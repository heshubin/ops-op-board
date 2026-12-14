/**
 * 分段计时（体验升级第 1 项）：把 computeBoard_ 拆成一段一段，记下每段的毫秒数，找出读看板数据的真实瓶颈。
 * 只读表格，不写任何东西。debugBoardTiming 是维护函数，第一行 requireAdmin_()（R22）。
 *
 * @author William.He
 * @date 2026-12-02
 */

/** 本次执行的计时点：label 和距上一个点的毫秒数 */
const PERF_STATE_ = { last: 0, marks: [] };

/**
 * 清空计时点，从现在开始计时。
 *
 * @return {void}
 */
function perfReset_() {
  PERF_STATE_.last = Date.now();
  PERF_STATE_.marks = [];
}

/**
 * 记一个计时点：从上一个点到现在用了多少毫秒。
 *
 * @param {string} label 这一段的名字
 * @return {void}
 */
function perfMark_(label) {
  const now = Date.now();
  PERF_STATE_.marks.push({ label: label, ms: now - PERF_STATE_.last });
  PERF_STATE_.last = now;
}

/**
 * 按 computeBoard_ 的顺序逐段读表格并计时，再单独测 OP List、Closed OP 的值和显示文字各读多久，
 * 以及看板数据 JSON 的长度。
 *
 * @return {Object} marks（每段毫秒数）、grids（读两张表的分项毫秒数）、totalMs、jsonLength
 */
function debugBoardTiming() {
  requireAdmin_();
  const startedAt = Date.now();
  perfReset_();
  const source = openSource_();
  perfMark_('openSource_');
  const aux = openAux_();
  perfMark_('openAux_');
  const people = readConfigPeople_(aux);
  perfMark_('readConfigPeople_');
  const params = readConfigParams_(aux);
  perfMark_('readConfigParams_');
  const calendarEntries = loadCalendar_(aux, people);
  perfMark_('loadCalendar_');
  const today = todayChinaIso_();
  const model = readOpList_(source);
  perfMark_('readOpList_');
  const closedFull = readClosedOp_(source);
  perfMark_('readClosedOp_（整页）');
  const closed = readClosedArchived_(source);
  perfMark_('readClosedArchived_（只读归档行）');
  const ctx = timingContext_(aux, people, params, today);
  const opLinks = readOpLinks_(model);
  perfMark_('readOpLinks_(OP List)');
  const closedLinks = readOpLinks_(closed);
  perfMark_('readOpLinks_(Closed 归档行)');
  const board = timingBuildItems_({ aux: aux, people: people, model: model, closed: closed, ctx: ctx,
    calendarEntries: calendarEntries }, opLinks, closedLinks);
  const base = buildBoardBase_(board, false);
  perfMark_('buildBoardBase_（风险、例会、数据问题）');
  const jsonLength = JSON.stringify(base).length;
  perfMark_('JSON.stringify');
  const result = { marks: PERF_STATE_.marks.slice(), grids: timingGrids_(source), totalMs: Date.now() - startedAt,
    jsonLength: jsonLength, closedFullRows: closedFull.rows.length, closedArchivedRows: closed.rows.length };
  console.log(JSON.stringify(result));
  return result;
}

/**
 * 计时版的上下文：周期、人名索引、排期明细、例会基线、延期标注、延期状态，每项一个计时点。
 *
 * @param {GoogleAppsScript.Spreadsheet.Spreadsheet} aux 辅助表格
 * @param {Array<Object>} people 配置页人员
 * @param {Object} params 配置页参数
 * @param {string} today 中国时间今天
 * @return {Object} computeBoard_ 同样结构的 ctx
 */
function timingContext_(aux, people, params, today) {
  const ctx = { today: today, cycle: buildCycle_(today, readCycleWeeks_(params)), lookup: buildPersonLookup_(people),
    reserveRatio: readReserveRatio_(params) };
  ctx.details = readScheduleDetails_(aux);
  perfMark_('readScheduleDetails_');
  ctx.baseline = readLatestBaseline_(aux);
  perfMark_('readLatestBaseline_');
  ctx.delayNotes = readDelayNotes_(aux);
  perfMark_('readDelayNotes_');
  ctx.delayStates = readAllDelayStates_();
  perfMark_('readAllDelayStates_');
  return ctx;
}

/**
 * 计时版的组装：buildItem_ 循环、延期标注、负载、提醒，每项一个计时点。
 *
 * @param {Object} board 已读好的部分：aux、people、model、closed、ctx、calendarEntries（就地补齐）
 * @param {Object} opLinks OP List 的 OP 号链接
 * @param {Object} closedLinks Closed OP 的 OP 号链接
 * @return {Object} computeBoard_ 同样结构的结果
 */
function timingBuildItems_(board, opLinks, closedLinks) {
  const built = buildBoardItems_(board.model, board.closed, board.ctx, opLinks, closedLinks);
  perfMark_('buildItem_ 循环 + annotateDelays_');
  board.opItems = built.opItems;
  board.closedItems = built.closedItems;
  board.load = computeLoad_(built.opItems.concat(built.closedAllItems), board.people, board.ctx);
  perfMark_('computeLoad_');
  board.reminders = remindersPayload_(readReminders_(board.aux));
  perfMark_('readReminders_');
  return board;
}

/**
 * 分别测 OP List、Closed OP 的表头、getValues、getDisplayValues 各用多少毫秒。
 *
 * @param {GoogleAppsScript.Spreadsheet.Spreadsheet} source 数据源表格
 * @return {Array<Object>} 每张表：sheet、rows、width、valuesMs、displayMs
 */
function timingGrids_(source) {
  return [SOURCE_SHEETS.OP_LIST, SOURCE_SHEETS.CLOSED_OP].map(function (name) {
    const sheet = getSourceSheet_(source, name);
    const lastRow = Math.max(sheet.getLastRow(), SOURCE_HEADER_ROW);
    const headerRow = sheet.getRange(SOURCE_HEADER_ROW, 1, 1, sheet.getLastColumn()).getValues()[0];
    const fieldIndex = buildFieldIndex_(headerRow);
    const width = Math.max.apply(null, Object.keys(fieldIndex).map(function (k) { return fieldIndex[k]; })) + 1;
    const range = sheet.getRange(1, 1, lastRow, width);
    let mark = Date.now();
    range.getValues();
    const valuesMs = Date.now() - mark;
    mark = Date.now();
    range.getDisplayValues();
    return { sheet: name, rows: lastRow, width: width, valuesMs: valuesMs, displayMs: Date.now() - mark };
  });
}
