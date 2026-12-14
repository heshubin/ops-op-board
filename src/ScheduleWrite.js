/**
 * 排期明细写回（§6、§5.1、D7、D14，R8、R17）：
 * - apiSaveSchedule：整组替换一个需求的明细行，带明细版本号做冲突检查；
 * - 同步 OP List：人天 = 天数之和，Tech Owner = 人员按天数从多到少用 / 连接，计划开始 = 最早开始，
 *   三格加批注「由看板维护（排期明细）」；发布日期按 D28 同步成明细最晚结束日（ScheduleEtaSync.js，主人 12/8 决定，
 *   原来 §5.1 的「只提示，不改发布日期」不再适用）。
 * 排期明细页是辅助表格里的一页，一个需求可以有多行，所以保存时先追加新行再删旧行，避免中途失败丢明细。
 *
 * @author William.He
 * @date 2026-12-01
 */

/** 摘要字节的取值范围：Apps Script 的 computeDigest 返回 -128 到 127，要加上它才是 0–255 */
const DIGEST_BYTE_RANGE = 256;

/** 十六进制的进制和每个字节的位数 */
const HEX_RADIX = 16;
const HEX_BYTE_WIDTH = 2;

/**
 * 一个需求的排期明细版本号：明细内容的摘要，没有明细时为空串。看板读数据时带上，保存时对照（§11）。
 *
 * @param {Array<Object>} details readScheduleDetails_ 里这个编号的行：person、start、end、days、note
 * @return {string} 版本号
 */
function scheduleVersion_(details) {
  if (!details || !details.length) {
    return '';
  }
  const text = details.map(function (detail) {
    return [detail.person, detail.start, detail.end, isNil_(detail.days) ? '' : detail.days, detail.note]
      .join(SCHEDULE_VERSION_SEPARATORS.FIELD);
  }).join(SCHEDULE_VERSION_SEPARATORS.ROW);
  const digest = Utilities.computeDigest(Utilities.DigestAlgorithm.MD5, text, Utilities.Charset.UTF_8);
  return digest.map(function (byte) {
    return (byte < 0 ? byte + DIGEST_BYTE_RANGE : byte).toString(HEX_RADIX).padStart(HEX_BYTE_WIDTH, '0');
  }).join('').slice(0, SCHEDULE_VERSION_LENGTH);
}

/**
 * null 或 undefined。
 *
 * @param {*} value 值
 * @return {boolean} 是空值时为 true
 */
function isNil_(value) {
  return value === null || value === undefined;
}

/**
 * 保存一个需求的排期明细（整组替换）。
 *
 * @param {string} number 需求编号
 * @param {Array<Object>} rows 明细行：person、start、end、days、note
 * @param {string} version 打开看板时读到的明细版本号，和现在的不同就按冲突处理
 * @param {?Object=} release 发布日期同步（D28）：{expected: 看板上的有效发布日期, restore: 撤销时拖动前的 {eta, etaUpdated}}
 * @return {Object} {ok, data: {number, count, manDays, techOwner, planStart, version, warning, release}} 或 {ok: false, error}
 */
function apiSaveSchedule(number, rows, version, release) {
  return runApi_('apiSaveSchedule', function (visitor) {
    requireAction_(visitor, ACTIONS.EDIT_SCHEDULE);
    const request = normalizeReleaseRequest_(release);
    return withScriptLock_(function () {
      return saveScheduleLocked_(visitor, number, { rows: rows, version: version, release: request });
    });
  });
}

/**
 * 在脚本锁里保存：定位需求 → 校验明细 → 版本和发布日期对照 → 替换明细 → 同步 OP List 和发布日期 → 日志。
 *
 * @param {Object} visitor resolveVisitor_ 的结果
 * @param {string} number 编号
 * @param {{rows: Array<Object>, version: string, release: Object}} input 明细行、前端带来的版本号、normalizeReleaseRequest_ 的结果
 * @return {Object} 保存结果
 */
function saveScheduleLocked_(visitor, number, input) {
  const source = openSource_();
  const aux = openAux_();
  const model = readOpList_(source);
  const record = findRowByNumber_(model, number);
  const plan = checkScheduleLocked_(aux, record, input.rows, input.version, buildPersonLookup_(readConfigPeople_(aux)));
  // 发布日期也参与冲突检查（D28）：别人改过发布日期时，明细和发布日期都不写
  checkReleaseLocked_(record, input.release);
  plan.release = input.release;
  const opts = runOpts_(LOG_SOURCES.BOARD, visitor.email);
  const saved = writeScheduleLocked_(aux, model, record, plan, { opts: opts, operator: visitor.email });
  appendChangeLog_(aux, saved.logs);
  return saved.result;
}

/**
 * 保存明细前的检查（不写任何东西）：校验明细行，再对照版本号，别人改过明细就按冲突拒绝。
 * apiSaveSchedule 和信息栏的合并保存（apiSaveDrawer）共用。
 *
 * @param {GoogleAppsScript.Spreadsheet.Spreadsheet} aux 辅助表格
 * @param {Object} record 需求行记录
 * @param {Array<Object>} rows 前端传来的明细行
 * @param {string} version 前端带来的版本号
 * @param {Object<string, Array<Object>>} lookup buildPersonLookup_ 的结果
 * @return {{clean: Array<Object>, current: Array<Object>}} 整理后的新明细、表格里现在的明细
 */
function checkScheduleLocked_(aux, record, rows, version, lookup) {
  const clean = normalizeScheduleRows_(rows, lookup);
  const current = readScheduleDetails_(aux)[record.number] || [];
  if (scheduleVersion_(current) !== String(isNil_(version) ? '' : version)) {
    const error = new Error(WRITE_ERROR_CODES.CONFLICT + ': ' + WRITE_MESSAGES.CONFLICT);
    error.latest = { number: record.number, detailVersion: scheduleVersion_(current), details: current };
    throw error;
  }
  return { clean: clean, current: current };
}

/**
 * 写明细：替换明细行 → 同步 OP List 的人天、Tech Owner、计划开始 → 同步发布日期（D28）。日志由调用方一次追加。
 *
 * @param {GoogleAppsScript.Spreadsheet.Spreadsheet} aux 辅助表格
 * @param {Object} model readOpList_ 的结果
 * @param {Object} record 需求行记录
 * @param {{clean: Array<Object>, current: Array<Object>, release: ?Object}} plan checkScheduleLocked_ 的结果，
 *   release 是 normalizeReleaseRequest_ 的结果（没有时照常同步、不做冲突检查）
 * @param {{opts: Object, operator: string}} who 日志上下文和明细「更新人」
 * @return {{logs: Array<Object>, result: Object}} 日志和保存结果（number、count、manDays、techOwner、planStart、version、warning、release）
 */
function writeScheduleLocked_(aux, model, record, plan, who) {
  replaceScheduleRows_(aux, record.number, plan.clean, who.operator);
  const synced = syncOpListFromSchedule_(model, record, plan.clean, who.opts);
  const release = syncReleaseFromSchedule_(model, record, plan.clean, plan.release || normalizeReleaseRequest_(null),
    { opts: who.opts, reason: RELEASE_SYNC_REASON });
  const logs = [logEntry_(who.opts, record.number, WRITE_LOG_FIELDS.SCHEDULE, describeScheduleRows_(plan.current),
    describeScheduleRows_(plan.clean), WRITE_LOG_REASONS.SCHEDULE_SAVE)].concat(synced.logs, release.logs);
  return {
    logs: logs,
    result: {
      number: record.number,
      count: plan.clean.length,
      manDays: synced.manDays,
      techOwner: synced.techOwner,
      planStart: synced.planStart,
      version: scheduleVersion_(plan.clean),
      // 发布日期已同步时 record.dates 是新值，提示自然为空；撤销或信息栏手填发布日期时仍可能提示
      warning: scheduleWarning_(plan.clean, effectiveEta_(record)),
      release: release.release
    }
  };
}

/**
 * 校验并整理前端传来的明细行：人员必须是配置页里的人（R8），日期完整且结束不早于开始，天数大于 0。
 *
 * @param {Array<Object>} rows 明细行
 * @param {Object<string, Array<Object>>} lookup buildPersonLookup_ 的结果
 * @return {Array<{person: string, start: string, end: string, days: number, note: string}>} 整理后的明细
 */
function normalizeScheduleRows_(rows, lookup) {
  if (!Array.isArray(rows) || !rows.length) {
    throw invalidError_(WRITE_MESSAGES.ROWS_REQUIRED);
  }
  if (rows.length > WRITE_LIMITS.MAX_SCHEDULE_ROWS) {
    throw invalidError_(WRITE_MESSAGES.ROWS_TOO_MANY);
  }
  return rows.map(function (input) {
    // 前端传来的某一行是 null 或不是对象时，当成空行处理，由下面的校验给出提示
    const row = input && typeof input === 'object' ? input : {};
    const person = matchPersonName_(String(row.person || ''), lookup).person;
    if (!person) {
      throw invalidError_(WRITE_MESSAGES.PERSON_UNKNOWN + String(row.person || ''));
    }
    const start = parseDateInput_(row.start);
    const end = parseDateInput_(row.end);
    if (!start || !end || end < start) {
      throw invalidError_(WRITE_MESSAGES.ROW_START_END);
    }
    const days = parseBoundedNumber_(row.days, WRITE_LIMITS.MAX_ROW_DAYS, WRITE_MESSAGES.ROW_DAYS_INVALID, 0);
    if (days === null) {
      throw invalidError_(WRITE_MESSAGES.ROW_DAYS_INVALID);
    }
    return { person: person.name, start: start, end: end, days: roundDays_(days),
      note: limitedText_(row.note, WRITE_LIMITS.TEXT_LENGTH) };
  });
}

/**
 * 天数保留一位小数。
 *
 * @param {number} days 天数
 * @return {number} 四舍五入后的天数
 */
function roundDays_(days) {
  return Math.round(days * DAYS_DECIMAL_FACTOR) / DAYS_DECIMAL_FACTOR;
}

/**
 * 明细在日志里的写法：人员 开始~结束 天数，多行用分号隔开。
 *
 * @param {Array<Object>} rows 明细行
 * @return {string} 文字，没有明细时为空串
 */
function describeScheduleRows_(rows) {
  return rows.map(function (row) {
    return row.person + ' ' + row.start + '~' + row.end + ' ' + (isNil_(row.days) ? '' : row.days) + '天';
  }).join('; ');
}

/**
 * 明细结束日晚于有效 ETA 时的提示（发布日期同步后一般为空，D28）。
 *
 * @param {Array<Object>} rows 整理后的明细
 * @param {string} eta 有效 ETA
 * @return {string} 提示，没有问题时为空串
 */
function scheduleWarning_(rows, eta) {
  const lastEnd = rows.reduce(function (max, row) { return row.end > max ? row.end : max; }, '');
  if (!eta || lastEnd <= eta) {
    return '';
  }
  return WRITE_MESSAGES.DETAIL_AFTER_ETA_PREFIX + lastEnd + WRITE_MESSAGES.DETAIL_AFTER_ETA_MIDDLE + eta;
}

/**
 * 信息栏同时手改「预计发布」时，写入后的有效发布日期（R2-2）：填了新日期就用它（写 N 还是写 O，有效值都是它）；
 * 清空时按 releaseColumnKey_ 的规则回退到另一列或空。
 *
 * @param {Object} record 需求行记录（写字段前）
 * @param {Array<Object>} list normalizeFieldChanges_ 的结果
 * @param {Array<string>} values 整理后的新值，和 list 一一对应
 * @return {string} 写入后的有效发布日期，没有时为空串
 */
function manualReleaseEta_(record, list, values) {
  const index = list.findIndex(function (change) { return change.spec.kind === WRITE_KIND.RELEASE; });
  const next = index < 0 ? '' : values[index];
  if (next) {
    return next;
  }
  return dateIso_(record, FIELD.ETA_UPDATED) ? dateIso_(record, FIELD.ETA) : '';
}

/**
 * 整组替换：先在末尾追加新行，再倒着删掉这个编号原来的行。
 *
 * @param {GoogleAppsScript.Spreadsheet.Spreadsheet} aux 辅助表格
 * @param {string} number 编号
 * @param {Array<Object>} rows 整理后的明细
 * @param {string} operator 更新人邮箱
 * @return {void}
 */
function replaceScheduleRows_(aux, number, rows, operator) {
  const table = readAuxTable_(aux, AUX_SHEETS.SCHEDULE);
  Object.keys(SCHEDULE_HEADERS).forEach(function (key) {
    if (table.col[SCHEDULE_HEADERS[key]] === undefined) {
      throw new Error(MODEL_ERROR_CODES.SHEET_STRUCTURE + ': ' + MODEL_MESSAGES.HEADER_MISSING +
        AUX_SHEETS.SCHEDULE + ' / ' + SCHEDULE_HEADERS[key]);
    }
  });
  const oldRows = [];
  table.display.forEach(function (row, i) {
    if (cellText_(row, table.col[SCHEDULE_HEADERS.NUMBER]) === number) {
      oldRows.push(i + CONFIG_HEADER_ROW + 1);
    }
  });
  const sheet = table.sheet;
  const width = sheet.getLastColumn();
  const stamp = Utilities.formatDate(new Date(), CHINA_TIME_ZONE, DATETIME_FORMAT);
  const values = rows.map(function (row) {
    const out = [];
    for (let c = 0; c < width; c++) {
      out.push('');
    }
    out[table.col[SCHEDULE_HEADERS.NUMBER]] = Number(number);
    out[table.col[SCHEDULE_HEADERS.PERSON]] = row.person;
    out[table.col[SCHEDULE_HEADERS.START]] = Utilities.parseDate(row.start, table.timeZone, ISO_DATE_FORMAT);
    out[table.col[SCHEDULE_HEADERS.END]] = Utilities.parseDate(row.end, table.timeZone, ISO_DATE_FORMAT);
    out[table.col[SCHEDULE_HEADERS.DAYS]] = row.days;
    out[table.col[SCHEDULE_HEADERS.NOTE]] = row.note;
    out[table.col[SCHEDULE_HEADERS.UPDATED_BY]] = operator;
    out[table.col[SCHEDULE_HEADERS.UPDATED_AT]] = stamp;
    return out;
  });
  const startRow = Math.max(sheet.getLastRow(), CONFIG_HEADER_ROW) + 1;
  const missing = startRow + values.length - 1 - sheet.getMaxRows();
  if (missing > 0) {
    sheet.insertRowsAfter(sheet.getMaxRows(), missing);
  }
  const range = sheet.getRange(startRow, 1, values.length, width);
  range.setValues(values);
  [SCHEDULE_HEADERS.START, SCHEDULE_HEADERS.END].forEach(function (header) {
    sheet.getRange(startRow, table.col[header] + 1, values.length, 1).setNumberFormat(ISO_DATE_FORMAT);
  });
  oldRows.reverse().forEach(function (rowNumber) { sheet.deleteRow(rowNumber); });
}

/**
 * 同步 OP List 的人天、Tech Owner、计划开始（§5.1），三格加批注；值没变的格子只补批注，不记日志。
 *
 * @param {Object} model readOpList_ 的结果
 * @param {Object} record 需求行记录
 * @param {Array<Object>} rows 整理后的明细
 * @param {{logSource: string, operator: string}} opts 日志来源和操作人
 * @return {{manDays: number, techOwner: string, planStart: string, logs: Array<Object>}} 同步后的值和日志
 */
function syncOpListFromSchedule_(model, record, rows, opts) {
  const daysByPerson = {};
  const order = [];
  rows.forEach(function (row) {
    if (daysByPerson[row.person] === undefined) {
      daysByPerson[row.person] = 0;
      order.push(row.person);
    }
    daysByPerson[row.person] += row.days;
  });
  // 天数从多到少；天数相同时保持第一次出现的先后（sort 在 V8 里是稳定的）
  const ranked = order.slice().sort(function (a, b) { return daysByPerson[b] - daysByPerson[a]; });
  const manDays = roundDays_(rows.reduce(function (sum, row) { return sum + row.days; }, 0));
  const planStart = rows.reduce(function (min, row) { return !min || row.start < min ? row.start : min; }, '');
  const techOwner = ranked.join(PERSON_SEPARATOR);
  const targets = [
    { key: FIELD.MAN_DAYS, value: manDays, isDate: false },
    { key: FIELD.TECH_OWNER, value: techOwner, isDate: false },
    { key: FIELD.PLAN_START, value: planStart, isDate: true }
  ];
  const logs = [];
  targets.forEach(function (target) {
    const column = requireColumn_(model, target.key);
    const oldText = String(model.grid.display[record.rowNumber - 1][column]).trim();
    const newText = target.isDate ? sheetTextOfIso_(target.value) : String(target.value);
    writeCell_(model, record.rowNumber, target.key, target.value, target.isDate);
    // 同一次保存里随后还要写字段时（apiSaveDrawer），字段日志的「旧值」要是同步后的值
    model.grid.display[record.rowNumber - 1][column] = newText;
    model.sheet.getRange(record.rowNumber, column + 1).setNote(SCHEDULE_NOTE_TEXT);
    if (plainText_(oldText) !== plainText_(newText)) {
      logs.push(logEntry_(opts, record.number, FIELD_LABELS[target.key], oldText, newText, WRITE_LOG_REASONS.SCHEDULE_SYNC));
    }
  });
  return { manDays: manDays, techOwner: techOwner, planStart: planStart, logs: logs };
}
