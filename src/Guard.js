/**
 * 安全守卫：环境表格拦截、管理员校验、编辑事件校验、统一打开数据源和辅助表格。
 * 网页应用以 William 身份执行，任何访问者都能用 google.script.run 调用不以 _ 结尾的顶层函数，
 * 所以权限必须在服务端检查（设计 §4、R22）。P5 起按脚本属性 ENV 区分测试/正式环境。
 *
 * @author William.He
 * @date 2026-11-30
 */

/**
 * 环境表格守卫（P5）：
 * - 测试环境永远禁止访问正式表（R15）；
 * - 正式环境禁止访问测试副本和测试辅助表格。
 * 所有打开、写入、建触发器之前都要调用。
 *
 * @param {string} spreadsheetId 要访问的表格 ID
 * @return {void}
 */
function assertEnvSheetAllowed_(spreadsheetId) {
  if (!isProdEnv_() && spreadsheetId === PRODUCTION_SPREADSHEET_ID) {
    throw new Error(ERROR_CODES.PRODUCTION_BLOCKED + ': ' + MESSAGES.PRODUCTION_BLOCKED);
  }
  if (isProdEnv_() && (spreadsheetId === TEST_SOURCE_SPREADSHEET_ID || spreadsheetId === TEST_AUX_SPREADSHEET_ID)) {
    throw new Error(ERROR_CODES.ENV_MISMATCH + ': ' + MESSAGES.ENV_MISMATCH);
  }
}

/**
 * 打开当前环境的数据源（测试环境=测试副本，正式环境=正式表）。
 *
 * @return {GoogleAppsScript.Spreadsheet.Spreadsheet} 数据源表格
 */
function openSource_() {
  assertEnvSheetAllowed_(SOURCE_SPREADSHEET_ID);
  // 同一次执行只 openById 一次：数据源有 45 个页签，每打开一次都要时间（体验升级第 2 项）
  if (!OPENED_SHEETS_.source) {
    OPENED_SHEETS_.source = SpreadsheetApp.openById(SOURCE_SPREADSHEET_ID);
  }
  return OPENED_SHEETS_.source;
}

/**
 * 打开当前环境的辅助表格（测试环境=测试辅助表格，正式环境=正式辅助表格）。同一次执行只打开一次。
 *
 * @return {GoogleAppsScript.Spreadsheet.Spreadsheet} 辅助表格
 */
function openAux_() {
  assertEnvSheetAllowed_(AUX_SPREADSHEET_ID);
  if (!OPENED_SHEETS_.aux) {
    OPENED_SHEETS_.aux = SpreadsheetApp.openById(AUX_SPREADSHEET_ID);
  }
  return OPENED_SHEETS_.aux;
}

/** 本次执行里已经打开的表格。Apps Script 每次执行都重新加载脚本，所以不会跨执行复用 */
const OPENED_SHEETS_ = { source: null, aux: null };

/**
 * 取当前访问者邮箱，统一去空格、转小写。编辑器运行和定时触发时可能为空。
 *
 * @return {string} 访问者邮箱，拿不到时为空字符串
 */
function getActiveEmail_() {
  return String(Session.getActiveUser().getEmail() || '').trim().toLowerCase();
}

/**
 * 只允许管理员继续执行。维护函数、dailyJob、digestTick 第一行调用（R22）。
 * 访问者邮箱为空（编辑器运行、定时触发）时放行；不为空且不是管理员就拒绝。
 *
 * @return {void}
 */
function requireAdmin_() {
  const email = getActiveEmail_();
  if (!email) {
    return;
  }
  const identity = resolveIdentity_(email);
  if (identity.role !== ROLES.ADMIN) {
    throw new Error(ERROR_CODES.FORBIDDEN + ': ' + MESSAGES.FORBIDDEN);
  }
}

/** 本次执行是否已经拿到脚本锁。同一次执行里嵌套调用（例如移回后再排序）不重复加锁 */
const SCRIPT_LOCK_STATE_ = { held: false };

/**
 * 在脚本锁里执行。所有移动行、删除行、编号的操作都走这里，避免两个操作同时改表格（§10）。
 * 同一次执行里已经拿到锁时直接执行，不再等待自己。
 *
 * @param {function(): *} work 要执行的操作
 * @return {*} work 的返回值
 */
function withScriptLock_(work) {
  if (SCRIPT_LOCK_STATE_.held) {
    return work();
  }
  const lock = LockService.getScriptLock();
  if (!lock.tryLock(LOCK_TIMEOUT_MS)) {
    throw new Error(MODEL_ERROR_CODES.LOCK_TIMEOUT + ': ' + MODEL_MESSAGES.LOCK_TIMEOUT);
  }
  SCRIPT_LOCK_STATE_.held = true;
  try {
    const result = work();
    // 释放锁之前把写入提交，下一个拿到锁的操作才能读到最新内容
    SpreadsheetApp.flush();
    // 所有加锁的写入都会改表格，看板快照随之过时（U2）
    markSnapshotDirty_();
    return result;
  } finally {
    SCRIPT_LOCK_STATE_.held = false;
    lock.releaseLock();
  }
}

/**
 * 判断是不是数据源表格上真实的编辑事件。
 * google.script.run 传不了 Range 对象，所以伪造的调用过不了 getSheet 检查（R22）。
 *
 * @param {Object} e 触发器事件对象
 * @return {boolean} 是当前环境数据源上的真实编辑事件时为 true
 */
function isRealEditEvent_(e) {
  if (!e || !e.range || typeof e.range.getSheet !== 'function') {
    return false;
  }
  if (!e.source || typeof e.source.getId !== 'function') {
    return false;
  }
  return e.source.getId() === SOURCE_SPREADSHEET_ID;
}
