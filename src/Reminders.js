/**
 * 铃铛提醒（§8.6、D18、D20，R18）：
 * - Adhoc 新增紧急需求：onSourceEdit 实时发现新编号；dailyJob 和脚本属性里上次的 Adhoc 编号集合对比兜底。
 * - Waiting Pool 里状态不是 9.Hold、计划日期和周期重叠 → 提醒，管理员可以一键「移回 Developing」；没排进周期的不提醒。
 * - 去重按条件签名（R18）：同一需求、同一类提醒，条件没变就不重复生成；Waiting Pool 的计划日期、状态变了，签名变了，重新提醒。
 * 提醒存在辅助表格「提醒」页，「已处理」也写在那里；只有管理员能看和处理。
 *
 * @author William.He
 * @date 2026-12-01
 */

/** 列表里最多带回多少条已处理的提醒（未处理的全部带回） */
const REMINDER_RESOLVED_LIMIT = 20;

/**
 * 读提醒页。
 *
 * @param {GoogleAppsScript.Spreadsheet.Spreadsheet} aux 辅助表格
 * @return {Array<{row: number, time: string, type: string, number: string, content: string, status: string, by: string, handledAt: string, signature: string}>} 提醒，按页里的先后
 */
function readReminders_(aux) {
  const table = readAuxTable_(aux, AUX_SHEETS.REMINDER);
  const col = table.col;
  const list = [];
  table.display.forEach(function (display, i) {
    const signature = cellText_(display, col[REMINDER_HEADERS.SIGNATURE]);
    if (!signature) {
      return;
    }
    list.push({
      row: i + CONFIG_HEADER_ROW + 1,
      time: cellText_(display, col[REMINDER_HEADERS.TIME]),
      type: cellText_(display, col[REMINDER_HEADERS.TYPE]),
      number: cellText_(display, col[REMINDER_HEADERS.NUMBER]),
      content: cellText_(display, col[REMINDER_HEADERS.CONTENT]),
      status: cellText_(display, col[REMINDER_HEADERS.STATUS]),
      by: cellText_(display, col[REMINDER_HEADERS.HANDLED_BY]),
      handledAt: cellText_(display, col[REMINDER_HEADERS.HANDLED_AT]),
      signature: signature
    });
  });
  return list;
}

/**
 * 给看板和邮件用的提醒：未处理的全部，已处理的最近几条，最新的在前。
 *
 * @param {Array<Object>} reminders readReminders_ 的结果
 * @return {{open: number, items: Array<Object>}} 未处理数量和列表
 */
function remindersPayload_(reminders) {
  const newestFirst = reminders.slice().reverse().map(function (r) {
    return { signature: r.signature, time: r.time, type: r.type, number: r.number, content: r.content, status: r.status,
      by: r.by, handledAt: r.handledAt };
  });
  const open = newestFirst.filter(function (r) { return r.status !== REMINDER_STATUS.DONE; });
  const done = newestFirst.filter(function (r) { return r.status === REMINDER_STATUS.DONE; }).slice(0, REMINDER_RESOLVED_LIMIT);
  return { open: open.length, items: open.concat(done) };
}

/**
 * 追加提醒；条件签名已经存在（不论处理过没有）就不再生成（R18）。
 *
 * @param {GoogleAppsScript.Spreadsheet.Spreadsheet} aux 辅助表格
 * @param {Array<{type: string, number: string, content: string, signature: string}>} candidates 候选提醒
 * @param {{logSource: string, operator: string}} opts 日志来源和操作人
 * @param {string} logReason 日志原因
 * @return {Array<Object>} 实际新增的提醒
 */
function addReminders_(aux, candidates, opts, logReason) {
  const known = {};
  readReminders_(aux).forEach(function (r) { known[r.signature] = true; });
  const fresh = candidates.filter(function (c) {
    if (known[c.signature]) {
      return false;
    }
    known[c.signature] = true;
    return true;
  });
  if (!fresh.length) {
    return [];
  }
  const table = readAuxTable_(aux, AUX_SHEETS.REMINDER);
  const stamp = Utilities.formatDate(new Date(), CHINA_TIME_ZONE, DATETIME_FORMAT);
  const rows = fresh.map(function (c) {
    const row = [];
    for (let i = 0; i < table.sheet.getLastColumn(); i++) {
      row.push('');
    }
    row[table.col[REMINDER_HEADERS.TIME]] = stamp;
    row[table.col[REMINDER_HEADERS.TYPE]] = c.type;
    row[table.col[REMINDER_HEADERS.NUMBER]] = c.number;
    row[table.col[REMINDER_HEADERS.CONTENT]] = c.content;
    row[table.col[REMINDER_HEADERS.STATUS]] = REMINDER_STATUS.OPEN;
    row[table.col[REMINDER_HEADERS.SIGNATURE]] = c.signature;
    return row;
  });
  // 整块先设成纯文本再写：条件签名里有 | 和日期，不能让表格自作主张改格式
  const startRow = Math.max(table.sheet.getLastRow(), CONFIG_HEADER_ROW) + 1;
  const missing = startRow + rows.length - 1 - table.sheet.getMaxRows();
  if (missing > 0) {
    table.sheet.insertRowsAfter(table.sheet.getMaxRows(), missing);
  }
  const range = table.sheet.getRange(startRow, 1, rows.length, rows[0].length);
  range.setNumberFormat(TEXT_NUMBER_FORMAT);
  range.setValues(rows);
  appendChangeLog_(aux, fresh.map(function (c) {
    return logEntry_(opts, c.number, REMINDER_LOG.FIELD, '', c.content, logReason);
  }));
  return fresh;
}

/**
 * 需求的一句话说明：编号、名称、Project Owner、状态。
 *
 * @param {Object} record 行记录
 * @return {string} 说明
 */
function describeRecord_(record) {
  return record.number + ' ' + record.name + REMINDER_TEXT.OWNER_LABEL + (record.owner || '') +
    REMINDER_TEXT.STATUS_LABEL + (record.status || '');
}

/**
 * 扫描 Adhoc 区，和脚本属性里上次记录的编号集合对比，新出现的编号生成提醒（D18 两层识别的两处都调它）。
 * 第一次运行（还没有记录）只记下当前集合作为基线，不生成提醒，免得把已经在 Adhoc 区的旧需求当成新的。
 *
 * @param {{logSource: string, operator: string}} opts 日志来源和操作人
 * @return {{initialized: boolean, current: number, created: Array<string>}} 扫描结果
 */
function scanAdhocNew_(opts) {
  return withScriptLock_(function () {
    const aux = openAux_();
    const model = readOpList_(openSource_());
    const current = model.requirements.filter(function (r) { return r.section === SECTION_KEY.ADHOC && r.number; });
    const props = PropertiesService.getScriptProperties();
    const raw = props.getProperty(ADHOC_KNOWN_PROP);
    props.setProperty(ADHOC_KNOWN_PROP, JSON.stringify(current.map(function (r) { return r.number; })));
    if (raw === null) {
      return { initialized: true, current: current.length, created: [] };
    }
    const known = new Set(JSON.parse(raw));
    const candidates = current.filter(function (r) { return !known.has(r.number); }).map(function (r) {
      return { type: REMINDER_TYPES.ADHOC_NEW, number: r.number, content: REMINDER_TEXT.ADHOC_PREFIX + describeRecord_(r),
        signature: [REMINDER_TYPES.ADHOC_NEW, r.number].join(REMINDER_SIGNATURE_SEPARATOR) };
    });
    const created = addReminders_(aux, candidates, opts, REMINDER_LOG.REASON_ADHOC);
    return { initialized: false, current: current.length, created: created.map(function (c) { return c.number; }) };
  });
}

/**
 * 扫描 Waiting Pool：状态不是 9.Hold、计划日期（含排期明细）和周期重叠的需求生成提醒；没排进周期的不提醒。
 * 签名带状态和日期，日期变了会重新提醒（R18）。
 *
 * @param {Object} board computeBoard_ 的结果
 * @param {{logSource: string, operator: string}} opts 日志来源和操作人
 * @return {Array<string>} 新生成提醒的编号
 */
function scanPoolInCycle_(board, opts) {
  const cycle = board.ctx.cycle;
  const candidates = board.opItems.filter(function (item) {
    return item.section === SECTION_KEY.WAITING_POOL && item.number && item.statusKind !== STATUS_KIND.HOLD &&
      item.segments.some(function (seg) { return rangesOverlap_(seg.start, seg.end, cycle.start, cycle.end); });
  }).map(function (item) {
    const plan = (item.planStart || '') + REMINDER_TEXT.RANGE_JOINER + (item.effectiveEta || '');
    return { type: REMINDER_TYPES.POOL_IN_CYCLE, number: item.number,
      content: REMINDER_TEXT.POOL_PREFIX + item.number + ' ' + item.name + REMINDER_TEXT.OWNER_LABEL + (item.owner || '') +
        REMINDER_TEXT.STATUS_LABEL + (item.status || '') + REMINDER_TEXT.PLAN_LABEL + plan,
      signature: [REMINDER_TYPES.POOL_IN_CYCLE, item.number, item.status, plan].join(REMINDER_SIGNATURE_SEPARATOR) };
  });
  return withScriptLock_(function () {
    return addReminders_(board.aux, candidates, opts, REMINDER_LOG.REASON_POOL).map(function (c) { return c.number; });
  });
}

/**
 * 管理员看提醒列表。
 *
 * @return {Object} {ok, data: {open, items}} 或 {ok: false, error}
 */
function apiListReminders() {
  return runApi_('apiListReminders', function (visitor) {
    requireAdminVisitor_(visitor);
    return remindersPayload_(readReminders_(openAux_()));
  });
}

/**
 * 管理员把一条提醒标记为已处理。
 *
 * @param {string} signature 提醒的条件签名
 * @return {Object} {ok, data: {open, items}} 或 {ok: false, error}
 */
function apiResolveReminder(signature) {
  return runApi_('apiResolveReminder', function (visitor) {
    requireAdminVisitor_(visitor);
    return withScriptLock_(function () {
      const aux = openAux_();
      const target = readReminders_(aux).filter(function (r) { return r.signature === String(signature); })[0];
      if (!target) {
        throw new Error(MODEL_ERROR_CODES.NOT_FOUND + ': ' + REMINDER_MESSAGES.NOT_FOUND);
      }
      const table = readAuxTable_(aux, AUX_SHEETS.REMINDER);
      const stamp = Utilities.formatDate(new Date(), CHINA_TIME_ZONE, DATETIME_FORMAT);
      const set = function (header, value) { table.sheet.getRange(target.row, table.col[header] + 1).setValue(value); };
      set(REMINDER_HEADERS.STATUS, REMINDER_STATUS.DONE);
      set(REMINDER_HEADERS.HANDLED_BY, visitor.email);
      set(REMINDER_HEADERS.HANDLED_AT, stamp);
      appendChangeLog_(aux, [logEntry_(runOpts_(LOG_SOURCES.BOARD, visitor.email), target.number, REMINDER_LOG.FIELD,
        REMINDER_STATUS.OPEN, REMINDER_STATUS.DONE, REMINDER_LOG.REASON_RESOLVE)]);
      return remindersPayload_(readReminders_(aux));
    });
  });
}
