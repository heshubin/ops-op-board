/**
 * 工作日历页（§7、D13）：读取例外、写入（一段日期批量）、删除，以及给看板的显示数据。
 * 类型：放假、调休上班、加班、请假、待定；人员留空表示全员。每个日期一行，便于按天删除。
 * 例外装进 WorkCalendar.js 的 CALENDAR_STATE_ 后，所有工作日计算（顺延、逾期、负载）自动按它算。
 *
 * @author William.He
 * @date 2026-12-01
 */

/**
 * 读工作日历页。日期读不出的行跳过；人员认不出的行标记 unknown，不参与计算（避免把某个人的请假当成全员放假）。
 *
 * @param {GoogleAppsScript.Spreadsheet.Spreadsheet} aux 辅助表格
 * @param {Object<string, Array<Object>>} lookup buildPersonLookup_ 的结果
 * @return {Array<{row: number, date: string, type: string, person: string, email: string, note: string, unknown: boolean}>} 例外
 */
function readCalendarEntries_(aux, lookup) {
  const table = readAuxTable_(aux, AUX_SHEETS.CALENDAR);
  const col = table.col;
  const entries = [];
  table.values.forEach(function (values, i) {
    const display = table.display[i];
    const date = auxDate_(values, display, col[CALENDAR_HEADERS.DATE], table.timeZone);
    const type = cellText_(display, col[CALENDAR_HEADERS.TYPE]);
    if (!date || CALENDAR_TYPE_EFFECT[type] === undefined) {
      return;
    }
    const person = cellText_(display, col[CALENDAR_HEADERS.PERSON]);
    const matched = person ? matchPersonName_(person, lookup).person : null;
    entries.push({
      row: i + CONFIG_HEADER_ROW + 1,
      date: date,
      type: type,
      person: matched ? matched.name : person,
      email: matched ? matched.email : '',
      note: cellText_(display, col[CALENDAR_HEADERS.NOTE]),
      unknown: !!person && !matched
    });
  });
  return entries;
}

/**
 * 读工作日历并装进计算用的状态。看板、每日任务、邮件都先调它。
 *
 * @param {GoogleAppsScript.Spreadsheet.Spreadsheet} aux 辅助表格
 * @param {Array<Object>} people readConfigPeople_ 的结果
 * @return {Array<Object>} readCalendarEntries_ 的结果
 */
function loadCalendar_(aux, people) {
  const entries = readCalendarEntries_(aux, buildPersonLookup_(people));
  setCalendar_(entries.filter(function (entry) { return !entry.unknown; }));
  return entries;
}

/**
 * 给看板的日历数据：全员休息的日期（斜纹）、默认休息但要上班的日期（单独一列）、待定日期（表头「?」）。
 *
 * @param {Array<Object>} entries readCalendarEntries_ 的结果
 * @return {{entries: Array<Object>, offDays: Array<string>, extraDays: Array<Object>, pendingDays: Array<Object>}} 看板用数据
 */
function buildCalendarPayload_(entries) {
  const offDays = [];
  const extra = {};
  const pendingDays = [];
  entries.forEach(function (entry) {
    const effect = CALENDAR_TYPE_EFFECT[entry.type];
    if (effect === CALENDAR_EFFECT.NONE) {
      pendingDays.push({ date: entry.date, note: entry.note });
    } else if (effect === CALENDAR_EFFECT.OFF && !entry.email && offDays.indexOf(entry.date) < 0) {
      offDays.push(entry.date);
    } else if (effect === CALENDAR_EFFECT.ON && !entry.unknown && !isDefaultWorkday_(entry.date)) {
      const slot = extra[entry.date] || { date: entry.date, all: false, persons: [], note: '' };
      slot.all = slot.all || !entry.email;
      if (entry.email && slot.persons.indexOf(entry.person) < 0) {
        slot.persons.push(entry.person);
      }
      slot.note = slot.note || entry.note;
      extra[entry.date] = slot;
    }
  });
  return {
    entries: entries.map(function (entry) {
      return { date: entry.date, type: entry.type, person: entry.person, note: entry.note, unknown: entry.unknown };
    }),
    offDays: offDays,
    extraDays: Object.keys(extra).sort().map(function (date) { return extra[date]; }),
    pendingDays: pendingDays
  };
}

/**
 * 写工作日历：添加（一段日期）或删除（一天）。只有管理员。
 *
 * @param {Object} request add：{mode, type, person, start, end, note}；remove：{mode, date, type, person}
 * @return {Object} {ok, data: {added, skipped, removed, calendar}} 或 {ok: false, error}
 */
function apiSaveCalendar(request) {
  return runApi_('apiSaveCalendar', function (visitor) {
    requireAction_(visitor, ACTIONS.EDIT_CALENDAR);
    return withScriptLock_(function () {
      return saveCalendarLocked_(visitor, request || {});
    });
  });
}

/**
 * 在脚本锁里处理日历写入，写完返回最新的日历数据，前端直接刷新。
 *
 * @param {Object} visitor 访问者
 * @param {Object} request 前端请求
 * @return {Object} 处理结果和最新日历
 */
function saveCalendarLocked_(visitor, request) {
  const aux = openAux_();
  const people = readConfigPeople_(aux);
  const lookup = buildPersonLookup_(people);
  const opts = runOpts_(LOG_SOURCES.BOARD, visitor.email);
  let result;
  if (request.mode === CALENDAR_OPS.ADD) {
    result = addCalendarRows_(aux, lookup, request, opts);
  } else if (request.mode === CALENDAR_OPS.REMOVE) {
    result = removeCalendarRows_(aux, lookup, request, opts);
  } else {
    throw invalidError_(CALENDAR_MESSAGES.OP_UNKNOWN + request.mode);
  }
  result.calendar = buildCalendarPayload_(readCalendarEntries_(aux, lookup));
  return result;
}

/**
 * 校验并整理「添加」请求：类型、人员、日期范围。
 *
 * @param {Object} request 前端请求
 * @param {Object<string, Array<Object>>} lookup buildPersonLookup_ 的结果
 * @return {{type: string, person: string, start: string, end: string, note: string}} 整理后的请求
 */
function normalizeCalendarAdd_(request, lookup) {
  if (CALENDAR_TYPE_EFFECT[request.type] === undefined) {
    throw invalidError_(CALENDAR_MESSAGES.TYPE_UNKNOWN + request.type);
  }
  const start = parseDateInput_(request.start);
  const end = parseDateInput_(request.end) || start;
  if (!start || end < start) {
    throw invalidError_(CALENDAR_MESSAGES.RANGE_INVALID);
  }
  if (addDaysIso_(start, CALENDAR_MAX_RANGE_DAYS) < end) {
    throw invalidError_(CALENDAR_MESSAGES.RANGE_TOO_LONG);
  }
  return { type: request.type, person: normalizePersons_(limitedText_(request.person, WRITE_LIMITS.TEXT_LENGTH), lookup),
    start: start, end: end, note: limitedText_(request.note, WRITE_LIMITS.TEXT_LENGTH) };
}

/**
 * 这一天写进日历有没有意义：放假、请假只对默认上班的日子有意义；调休上班、加班只对默认休息的日子有意义；待定都写。
 *
 * @param {string} type 日历类型
 * @param {string} iso 日期
 * @return {boolean} 有意义时为 true
 */
function calendarDayMatters_(type, iso) {
  const effect = CALENDAR_TYPE_EFFECT[type];
  if (effect === CALENDAR_EFFECT.NONE) {
    return true;
  }
  return effect === CALENDAR_EFFECT.OFF ? isDefaultWorkday_(iso) : !isDefaultWorkday_(iso);
}

/**
 * 添加一段日期：每天一行，已经有同日期、同类型、同人员的行不重复写；写完记一条日志。
 *
 * @param {GoogleAppsScript.Spreadsheet.Spreadsheet} aux 辅助表格
 * @param {Object<string, Array<Object>>} lookup buildPersonLookup_ 的结果
 * @param {Object} request 前端请求
 * @param {{logSource: string, operator: string}} opts 日志来源和操作人
 * @return {{added: number, skipped: number, removed: number}} 写入情况
 */
function addCalendarRows_(aux, lookup, request, opts) {
  const input = normalizeCalendarAdd_(request, lookup);
  const existing = {};
  readCalendarEntries_(aux, lookup).forEach(function (entry) {
    existing[[entry.date, entry.type, entry.person].join(CALENDAR_LOG.KEY_JOINER)] = true;
  });
  const table = readAuxTable_(aux, AUX_SHEETS.CALENDAR);
  const rows = [];
  let skipped = 0;
  for (let day = input.start, i = 0; day <= input.end && i <= CALENDAR_MAX_RANGE_DAYS; day = addDaysIso_(day, 1), i++) {
    const key = [day, input.type, input.person].join(CALENDAR_LOG.KEY_JOINER);
    if (existing[key] || !calendarDayMatters_(input.type, day)) {
      skipped += 1;
      continue;
    }
    rows.push(calendarRowValues_(table, day, input));
  }
  if (!rows.length) {
    throw invalidError_(CALENDAR_MESSAGES.NOTHING_TO_WRITE);
  }
  appendRowsToSheet_(table.sheet, rows, table.col[CALENDAR_HEADERS.DATE]);
  appendChangeLog_(aux, [logEntry_(opts, '', CALENDAR_LOG.FIELD, '', describeCalendarChange_(input, rows.length),
    CALENDAR_LOG.REASON_ADD)]);
  return { added: rows.length, skipped: skipped, removed: 0 };
}

/**
 * 一行日历的值，按表头名放进对应的列。日期写表格时区当天 0 点。
 *
 * @param {Object} table readAuxTable_ 的结果
 * @param {string} iso 日期
 * @param {{type: string, person: string, note: string}} input 整理后的请求
 * @return {Array<*>} 整行的值
 */
function calendarRowValues_(table, iso, input) {
  const width = table.sheet.getLastColumn();
  const row = [];
  for (let c = 0; c < width; c++) {
    row.push('');
  }
  row[table.col[CALENDAR_HEADERS.DATE]] = Utilities.parseDate(iso, table.timeZone, ISO_DATE_FORMAT);
  row[table.col[CALENDAR_HEADERS.TYPE]] = input.type;
  row[table.col[CALENDAR_HEADERS.PERSON]] = input.person;
  row[table.col[CALENDAR_HEADERS.NOTE]] = input.note;
  return row;
}

/**
 * 在页末追加若干行；日期列设成 yyyy-MM-dd 显示，行数不够时先加行。
 *
 * @param {GoogleAppsScript.Spreadsheet.Sheet} sheet 页
 * @param {Array<Array<*>>} rows 整行的值
 * @param {number} dateColumn 日期列下标（从 0 开始），没有日期列时传 -1
 * @return {void}
 */
function appendRowsToSheet_(sheet, rows, dateColumn) {
  const startRow = Math.max(sheet.getLastRow(), CONFIG_HEADER_ROW) + 1;
  const missing = startRow + rows.length - 1 - sheet.getMaxRows();
  if (missing > 0) {
    sheet.insertRowsAfter(sheet.getMaxRows(), missing);
  }
  sheet.getRange(startRow, 1, rows.length, rows[0].length).setValues(rows);
  if (dateColumn >= 0) {
    sheet.getRange(startRow, dateColumn + 1, rows.length, 1).setNumberFormat(ISO_DATE_FORMAT);
  }
}

/**
 * 日志里的描述：类型 开始~结束 人员（共几天）。
 *
 * @param {{type: string, person: string, start: string, end: string}} input 整理后的请求
 * @param {number} count 写入的天数
 * @return {string} 描述
 */
function describeCalendarChange_(input, count) {
  const range = input.start === input.end ? input.start : input.start + CALENDAR_LOG.RANGE_JOINER + input.end;
  return [input.type, range, input.person || CALENDAR_LOG.ALL_STAFF, count + CALENDAR_LOG.DAYS_SUFFIX].join(' ');
}

/**
 * 删除一天的一条日历例外（日期 + 类型 + 人员对得上的行）。
 *
 * @param {GoogleAppsScript.Spreadsheet.Spreadsheet} aux 辅助表格
 * @param {Object<string, Array<Object>>} lookup buildPersonLookup_ 的结果
 * @param {Object} request 前端请求：date、type、person
 * @param {{logSource: string, operator: string}} opts 日志来源和操作人
 * @return {{added: number, skipped: number, removed: number}} 删除情况
 */
function removeCalendarRows_(aux, lookup, request, opts) {
  const date = parseDateInput_(request.date);
  const person = normalizePersons_(limitedText_(request.person, WRITE_LIMITS.TEXT_LENGTH), lookup);
  const targets = readCalendarEntries_(aux, lookup).filter(function (entry) {
    return entry.date === date && entry.type === request.type && entry.person === person;
  });
  if (!targets.length) {
    throw invalidError_(CALENDAR_MESSAGES.NOT_FOUND);
  }
  const sheet = aux.getSheetByName(AUX_SHEETS.CALENDAR);
  targets.map(function (entry) { return entry.row; }).sort(function (a, b) { return b - a; })
    .forEach(function (row) { sheet.deleteRow(row); });
  appendChangeLog_(aux, [logEntry_(opts, '', CALENDAR_LOG.FIELD,
    describeCalendarChange_({ type: request.type, person: person, start: date, end: date }, targets.length), '',
    CALENDAR_LOG.REASON_REMOVE)]);
  return { added: 0, skipped: 0, removed: targets.length };
}
