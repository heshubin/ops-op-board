/**
 * 延期（§3.2、D12，Q2，R12、R13）：
 * - 确认逾期（业务侧）：状态 1/2 且确认截止已过 → 应顺延 X 个工作日（R12，按全员工作日历）。
 *   dailyJob 按差额把有效 ETA 顺延写进更新发布时间（O 列），已顺延天数存脚本属性（R13，重复运行不叠加），
 *   有排期明细的明细一起顺延；状态变成 3 以后停止，最终顺延天数记进变更日志。
 * - 开发逾期（技术侧）：状态 3/4/5 且过了有效 ETA → 看板标红「开发逾期 X 个工作日」，不改日期（风险清单里已有，这里给条目加标注）。
 * - 管理员修改：改归属和顺延天数，原因必填，写延期标注页和日志，O 列按差额重算，看板显示「已人工调整」。
 *   规则：填了顺延天数 → 以它为准（任何状态都按它重算，0 表示取消顺延）；没填天数、归属是「不算延期」→ 0；
 *   没填天数、其他归属 → 仍按自动计算（归属只是标签）。
 *
 * @author William.He
 * @date 2026-12-01
 */

/**
 * 读延期标注页：每个编号只取最后一行（管理员最近一次修改）。
 *
 * @param {GoogleAppsScript.Spreadsheet.Spreadsheet} aux 辅助表格
 * @return {Object<string, {attribution: string, days: ?number, reason: string, by: string, at: string}>} 编号 → 最近一次修改
 */
function readDelayNotes_(aux) {
  const table = readAuxTable_(aux, AUX_SHEETS.DELAY);
  const col = table.col;
  const notes = {};
  table.display.forEach(function (display) {
    const number = cellText_(display, col[DELAY_HEADERS.NUMBER]);
    if (!number) {
      return;
    }
    const daysText = cellText_(display, col[DELAY_HEADERS.DAYS]);
    notes[number] = {
      attribution: cellText_(display, col[DELAY_HEADERS.ATTRIBUTION]),
      days: daysText === '' || !isFinite(Number(daysText)) ? null : Number(daysText),
      reason: cellText_(display, col[DELAY_HEADERS.REASON]),
      by: cellText_(display, col[DELAY_HEADERS.BY]),
      at: cellText_(display, col[DELAY_HEADERS.AT])
    };
  });
  return notes;
}

/**
 * 读全部已顺延天数（脚本属性）。
 *
 * @return {Object<string, {days: number, final: boolean}>} 编号 → 状态
 */
function readAllDelayStates_() {
  const all = PropertiesService.getScriptProperties().getProperties();
  const states = {};
  Object.keys(all).forEach(function (key) {
    if (key.indexOf(DELAY_PROP_PREFIX) !== 0) {
      return;
    }
    try {
      const parsed = JSON.parse(all[key]);
      states[key.slice(DELAY_PROP_PREFIX.length)] = { days: Number(parsed.days) || 0, final: parsed.final === true };
    } catch (err) {
      // 属性内容坏了就当没有顺延过，只记日志，不影响其他需求
      console.error('延期状态读取失败：' + key, err);
    }
  });
  return states;
}

/**
 * 写一个需求的已顺延状态。
 *
 * @param {string} number 编号
 * @param {{days: number, final: boolean}} state 状态
 * @return {void}
 */
function writeDelayState_(number, state) {
  PropertiesService.getScriptProperties().setProperty(DELAY_PROP_PREFIX + number, JSON.stringify(state));
}

/**
 * 这条需求应该顺延多少个工作日（管理员覆盖优先，其次自动计算）。返回 null 表示不需要处理（已确认且没有覆盖）。
 *
 * @param {Object} record OP List 行记录
 * @param {string} today 中国时间今天
 * @param {?Object} note 延期标注页里的最近一次修改
 * @return {?number} 应顺延的工作日数
 */
function delayTarget_(record, today, note) {
  if (note && note.days !== null) {
    return note.days;
  }
  if (UNCONFIRMED_STATUS_KINDS.indexOf(record.statusKind) < 0) {
    return null;
  }
  if (note && note.attribution === DELAY_ATTRIBUTIONS.NONE) {
    return 0;
  }
  return overdueWorkdays_(dateIso_(record, FIELD.CONFIRM_DUE), today);
}

/**
 * 确认逾期顺延（dailyJob 和管理员保存延期后都调用）：按差额顺延有效 ETA 和排期明细，已确认的记最终天数。
 *
 * @param {{logSource: string, operator: string}} opts 日志来源和操作人
 * @param {string=} onlyNumber 只处理这个编号（管理员保存延期后），不传处理全部
 * @return {Array<Object>} 每条有动作的需求：number、action、target、applied、from、to、detailsShifted
 */
function applyConfirmDelays_(opts, onlyNumber) {
  return withScriptLock_(function () {
    const source = openSource_();
    const aux = openAux_();
    loadCalendar_(aux, readConfigPeople_(aux));
    const model = readOpList_(source);
    const today = todayChinaIso_();
    const notes = readDelayNotes_(aux);
    const states = readAllDelayStates_();
    const details = readScheduleDetails_(aux);
    const results = [];
    const logs = [];
    model.requirements.forEach(function (record) {
      if (!record.number || (onlyNumber && record.number !== String(onlyNumber)) || record.section === SECTION_KEY.WAITING_POOL) {
        return;
      }
      const target = delayTarget_(record, today, notes[record.number]);
      const state = states[record.number] || { days: 0, final: false };
      const outcome = target === null ?
        finalizeDelay_(record, state, opts, logs) :
        shiftForTarget_(model, aux, record, state, target, details[record.number] || [], opts, logs);
      if (outcome) {
        results.push(Object.assign({ number: record.number }, outcome));
      }
    });
    appendChangeLog_(aux, logs);
    return results;
  });
}

/**
 * 状态已经变成 3 以上、也没有管理员覆盖：停止顺延，第一次发现时把最终顺延天数记进日志。
 *
 * @param {Object} record 行记录
 * @param {{days: number, final: boolean}} state 已顺延状态
 * @param {{logSource: string, operator: string}} opts 日志来源和操作人
 * @param {Array<Object>} logs 日志收集
 * @return {?Object} 处理结果，没有动作时为空
 */
function finalizeDelay_(record, state, opts, logs) {
  if (state.days <= 0 || state.final) {
    return null;
  }
  writeDelayState_(record.number, { days: state.days, final: true });
  logs.push(logEntry_(opts, record.number, DELAY_LOG.FINAL_FIELD, '', state.days + DELAY_LOG.DAYS_SUFFIX, DELAY_LOG.REASON_FINAL));
  return { action: 'final', applied: state.days };
}

/**
 * 按差额顺延：差额 = 应顺延 − 已顺延。ETA 写更新发布时间（Q2），明细同步移动，已顺延天数写回脚本属性。
 *
 * @param {Object} model readOpList_ 的结果
 * @param {GoogleAppsScript.Spreadsheet.Spreadsheet} aux 辅助表格
 * @param {Object} record 行记录
 * @param {{days: number, final: boolean}} state 已顺延状态
 * @param {number} target 应顺延的工作日数
 * @param {Array<Object>} detailRows 这个需求的排期明细
 * @param {{logSource: string, operator: string}} opts 日志来源和操作人
 * @param {Array<Object>} logs 日志收集
 * @return {?Object} 处理结果，没有动作时为空
 */
function shiftForTarget_(model, aux, record, state, target, detailRows, opts, logs) {
  const delta = target - state.days;
  if (delta === 0) {
    if (state.final) {
      // 状态又回到 1/2：重新开始计算，但已顺延天数保留，所以只需要取消「最终」标记
      writeDelayState_(record.number, { days: state.days, final: false });
    }
    return null;
  }
  const eta = effectiveEta_(record);
  if (!eta) {
    // 没有 ETA 无处可顺延（确认前不承诺 ETA，D10）；不记已顺延天数，等填了 ETA 再补
    return { action: 'skip-no-eta', target: target, applied: state.days };
  }
  const next = addWorkdays_(eta, delta);
  const written = writeFieldValue_(model, record, { field: FIELD.ETA_UPDATED, kind: WRITE_KIND.DATE }, next);
  logs.push(logEntry_(opts, record.number, FIELD_LABELS[FIELD.ETA_UPDATED], written.oldText, written.newText,
    DELAY_LOG.REASON_SHIFT + '：' + state.days + ' → ' + target + DELAY_LOG.DAYS_SUFFIX));
  const shifted = shiftScheduleDetails_(model, aux, record, detailRows, delta, opts, logs);
  writeDelayState_(record.number, { days: target, final: false });
  return { action: 'shift', target: target, applied: target, delta: delta, from: eta, to: next, detailsShifted: shifted };
}

/**
 * 排期明细一起顺延 delta 个工作日，并按 §5.1 同步 OP List 的人天、Tech Owner、计划开始。
 *
 * @param {Object} model readOpList_ 的结果
 * @param {GoogleAppsScript.Spreadsheet.Spreadsheet} aux 辅助表格
 * @param {Object} record 行记录
 * @param {Array<Object>} detailRows readScheduleDetails_ 里这个编号的行
 * @param {number} delta 顺延的工作日数，负数表示往前
 * @param {{logSource: string, operator: string}} opts 日志来源和操作人
 * @param {Array<Object>} logs 日志收集
 * @return {number} 移动的明细行数
 */
function shiftScheduleDetails_(model, aux, record, detailRows, delta, opts, logs) {
  if (!detailRows.length) {
    return 0;
  }
  const table = readAuxTable_(aux, AUX_SHEETS.SCHEDULE);
  const stamp = Utilities.formatDate(new Date(), CHINA_TIME_ZONE, DATETIME_FORMAT);
  const moved = detailRows.map(function (detail) {
    return { row: detail.row, person: detail.person, days: detail.days, note: detail.note,
      start: addWorkdays_(detail.start, delta), end: addWorkdays_(detail.end, delta) };
  });
  moved.forEach(function (detail) {
    const set = function (header, value) { table.sheet.getRange(detail.row, table.col[header] + 1).setValue(value); };
    set(SCHEDULE_HEADERS.START, Utilities.parseDate(detail.start, table.timeZone, ISO_DATE_FORMAT));
    set(SCHEDULE_HEADERS.END, Utilities.parseDate(detail.end, table.timeZone, ISO_DATE_FORMAT));
    set(SCHEDULE_HEADERS.UPDATED_BY, opts.operator);
    set(SCHEDULE_HEADERS.UPDATED_AT, stamp);
  });
  logs.push(logEntry_(opts, record.number, DELAY_LOG.DETAIL_FIELD, describeScheduleRows_(detailRows), describeScheduleRows_(moved),
    DELAY_LOG.REASON_DETAIL));
  const synced = syncOpListFromSchedule_(model, record, moved.map(function (detail) {
    return { person: detail.person, start: detail.start, end: detail.end, days: detail.days || 0, note: detail.note };
  }), opts);
  synced.logs.forEach(function (entry) { logs.push(entry); });
  return moved.length;
}

/**
 * 给看板条目加延期标注：确认逾期天数、开发逾期天数、已顺延天数、管理员人工调整。
 *
 * @param {Array<Object>} items 看板条目
 * @param {Object} ctx computeBoard_ 的上下文：today、delayNotes、delayStates
 * @return {void}
 */
function annotateDelays_(items, ctx) {
  items.forEach(function (item) {
    item.delay = null;
    if (item.closed || !item.number) {
      return;
    }
    const note = ctx.delayNotes[item.number] || null;
    const state = ctx.delayStates[item.number] || null;
    const confirmOverdue = UNCONFIRMED_STATUS_KINDS.indexOf(item.statusKind) >= 0 ? overdueWorkdays_(item.confirmDue, ctx.today) : 0;
    const devOverdue = CONFIRMED_STATUS_KINDS.indexOf(item.statusKind) >= 0 ? overdueWorkdays_(item.effectiveEta, ctx.today) : 0;
    if (!confirmOverdue && !devOverdue && !note && !(state && state.days)) {
      return;
    }
    item.delay = {
      confirmOverdue: confirmOverdue,
      devOverdue: devOverdue,
      applied: state ? state.days : 0,
      manual: !!note,
      attribution: note ? note.attribution : '',
      overrideDays: note ? note.days : null,
      reason: note ? note.reason : '',
      by: note ? note.by : '',
      at: note ? note.at : ''
    };
  });
}

/**
 * 整理管理员修改延期的输入：原因必填，归属必须在四个取值里，天数留空表示按自动计算。
 *
 * @param {string} attribution 归属
 * @param {*} daysText 顺延天数
 * @param {string} reason 原因
 * @return {{attribution: string, days: ?number, reason: string}} 整理后的输入
 */
function normalizeDelayInput_(attribution, daysText, reason) {
  const cleanReason = limitedText_(reason, WRITE_LIMITS.REASON_LENGTH);
  if (!cleanReason) {
    throw invalidError_(DELAY_MESSAGES.REASON_REQUIRED);
  }
  const values = Object.keys(DELAY_ATTRIBUTIONS).map(function (key) { return DELAY_ATTRIBUTIONS[key]; });
  if (values.indexOf(attribution) < 0) {
    throw invalidError_(DELAY_MESSAGES.ATTRIBUTION_UNKNOWN + attribution);
  }
  const text = String(isNil_(daysText) ? '' : daysText).trim();
  let days = null;
  if (text !== '') {
    days = Number(text);
    if (!Number.isInteger(days) || days < 0 || days > DELAY_MAX_DAYS) {
      throw invalidError_(DELAY_MESSAGES.DAYS_INVALID);
    }
  }
  return { attribution: attribution, days: days, reason: cleanReason };
}

/**
 * 管理员修改延期归属和顺延天数（§3.2）：写延期标注页和日志，再按差额重算 ETA 和明细。
 *
 * @param {string} number 需求编号
 * @param {string} attribution 归属：业务侧、技术侧、外部依赖、不算延期
 * @param {*} daysText 顺延天数，留空 = 按自动计算
 * @param {string} reason 原因（必填）
 * @return {Object} {ok, data: {number, results}} 或 {ok: false, error}
 */
function apiSaveDelay(number, attribution, daysText, reason) {
  return runApi_('apiSaveDelay', function (visitor) {
    requireAction_(visitor, ACTIONS.EDIT_DELAY);
    const input = normalizeDelayInput_(attribution, daysText, reason);
    return withScriptLock_(function () {
      return saveDelayLocked_(visitor, number, input);
    });
  });
}

/**
 * 在脚本锁里保存延期修改。
 *
 * @param {Object} visitor 访问者
 * @param {string} number 编号
 * @param {{attribution: string, days: ?number, reason: string}} input 整理后的输入
 * @return {{number: string, results: Array<Object>}} 保存结果和重算结果
 */
function saveDelayLocked_(visitor, number, input) {
  const aux = openAux_();
  const record = findRowByNumber_(readOpList_(openSource_()), number);
  const opts = runOpts_(LOG_SOURCES.BOARD, visitor.email);
  const previous = readDelayNotes_(aux)[record.number];
  const table = readAuxTable_(aux, AUX_SHEETS.DELAY);
  const stamp = Utilities.formatDate(new Date(), CHINA_TIME_ZONE, DATETIME_FORMAT);
  const row = [];
  for (let c = 0; c < table.sheet.getLastColumn(); c++) {
    row.push('');
  }
  row[table.col[DELAY_HEADERS.NUMBER]] = Number(record.number);
  row[table.col[DELAY_HEADERS.ATTRIBUTION]] = input.attribution;
  row[table.col[DELAY_HEADERS.DAYS]] = input.days === null ? '' : input.days;
  row[table.col[DELAY_HEADERS.REASON]] = input.reason;
  row[table.col[DELAY_HEADERS.BY]] = visitor.email;
  row[table.col[DELAY_HEADERS.AT]] = stamp;
  appendRowsToSheet_(table.sheet, [row], -1);
  appendChangeLog_(aux, [logEntry_(opts, record.number, DELAY_LOG.MANUAL_FIELD, describeDelayNote_(previous),
    describeDelayNote_(input), DELAY_LOG.REASON_MANUAL_PREFIX + input.reason)]);
  return { number: record.number, results: applyConfirmDelays_(opts, record.number) };
}

/**
 * 延期标注在日志里的写法：归属，顺延天数（没填写「自动」）。
 *
 * @param {?{attribution: string, days: ?number}} note 标注
 * @return {string} 文字，没有标注时为空串
 */
function describeDelayNote_(note) {
  if (!note) {
    return '';
  }
  return note.attribution + '，' + (note.days === null ? DELAY_LOG.AUTO_TEXT : note.days + DELAY_LOG.DAYS_SUFFIX);
}
