/**
 * 默认显示范围（D27、R31、R32）：配置页参数块里的「默认显示过去 / 未来周数」「例会回顾过去 / 未来周数」，
 * 管理员在「设置 → 显示范围」里改，全员共用。打开看板、点「今天」按日常范围显示，例会页「例会回顾」按例会范围。
 * 参数行不存在或值不合法时用默认值；第一次保存时在参数块末尾追加参数行。
 *
 * @author William.He
 * @date 2026-12-08
 */

/**
 * 读显示范围。
 *
 * @param {Object<string, *>} params readConfigParams_ 的结果
 * @return {{past: number, future: number, meetingPast: number, meetingFuture: number}} 显示范围（周）
 */
function readViewSettings_(params) {
  return {
    past: viewParam_(params[VIEW_PARAMS.PAST], VIEW_DEFAULTS.past, VIEW_RANGE.PAST_MIN, VIEW_RANGE.PAST_MAX),
    future: viewParam_(params[VIEW_PARAMS.FUTURE], VIEW_DEFAULTS.future, VIEW_RANGE.FUTURE_MIN, VIEW_RANGE.FUTURE_MAX),
    meetingPast: viewParam_(params[VIEW_PARAMS.MEETING_PAST], VIEW_DEFAULTS.meetingPast, VIEW_RANGE.PAST_MIN, VIEW_RANGE.PAST_MAX),
    meetingFuture: viewParam_(params[VIEW_PARAMS.MEETING_FUTURE], VIEW_DEFAULTS.meetingFuture,
      VIEW_RANGE.FUTURE_MIN, VIEW_RANGE.FUTURE_MAX)
  };
}

/**
 * 一个周数参数：必须是 minimum 到 maximum 之间的整数，否则用默认值。
 *
 * @param {*} raw 参数块里的值
 * @param {number} fallback 默认值
 * @param {number} minimum 下限
 * @param {number} maximum 上限
 * @return {number} 周数
 */
function viewParam_(raw, fallback, minimum, maximum) {
  const text = String(raw === undefined || raw === null ? '' : raw).trim();
  const value = Number(text);
  return text !== '' && Number.isInteger(value) && value >= minimum && value <= maximum ? value : fallback;
}

/**
 * 校验设置面板传来的显示范围，不合法就报错（不悄悄改成默认值）。
 *
 * @param {Object} input 前端输入：past、future、meetingPast、meetingFuture
 * @return {{past: number, future: number, meetingPast: number, meetingFuture: number}} 整理后的显示范围
 */
function normalizeViewSettings_(input) {
  const source = input && typeof input === 'object' ? input : {};
  const check = function (value, minimum, maximum, message) {
    const number = Number(value);
    if (String(value === undefined || value === null ? '' : value).trim() === '' || !Number.isInteger(number) ||
      number < minimum || number > maximum) {
      throw invalidError_(message);
    }
    return number;
  };
  return {
    past: check(source.past, VIEW_RANGE.PAST_MIN, VIEW_RANGE.PAST_MAX, VIEW_MESSAGES.PAST_INVALID),
    future: check(source.future, VIEW_RANGE.FUTURE_MIN, VIEW_RANGE.FUTURE_MAX, VIEW_MESSAGES.FUTURE_INVALID),
    meetingPast: check(source.meetingPast, VIEW_RANGE.PAST_MIN, VIEW_RANGE.PAST_MAX, VIEW_MESSAGES.PAST_INVALID),
    meetingFuture: check(source.meetingFuture, VIEW_RANGE.FUTURE_MIN, VIEW_RANGE.FUTURE_MAX, VIEW_MESSAGES.FUTURE_INVALID)
  };
}

/**
 * 管理员保存显示范围：写变了的参数和配置页里还没有的参数行，记日志；返回最新的显示范围。
 *
 * @param {Object} input past、future、meetingPast、meetingFuture
 * @return {Object} {ok, data: {view}} 或 {ok: false, error}
 */
function apiSaveViewSettings(input) {
  return runApi_('apiSaveViewSettings', function (visitor) {
    requireAction_(visitor, ACTIONS.EDIT_CONFIG);
    const next = normalizeViewSettings_(input);
    return withScriptLock_(function () {
      const aux = openAux_();
      const params = readConfigParams_(aux);
      const before = readViewSettings_(params);
      const opts = runOpts_(LOG_SOURCES.BOARD, visitor.email);
      // 写入：值变了的参数，以及配置页里还没有这一行的参数（第一次保存时 4 个参数都落到配置页，管理员能看到，UX4-8）
      const changes = [
        { param: VIEW_PARAMS.PAST, old: before.past, now: next.past },
        { param: VIEW_PARAMS.FUTURE, old: before.future, now: next.future },
        { param: VIEW_PARAMS.MEETING_PAST, old: before.meetingPast, now: next.meetingPast },
        { param: VIEW_PARAMS.MEETING_FUTURE, old: before.meetingFuture, now: next.meetingFuture }
      ].map(function (change) {
        return Object.assign(change, { missing: !Object.prototype.hasOwnProperty.call(params, change.param) });
      }).filter(function (change) { return change.missing || change.old !== change.now; });
      changes.forEach(function (change) { writeOrAppendConfigParam_(aux, change.param, change.now); });
      // 新追加的参数行，改前值记空（表格里原来没有这一行）
      appendChangeLog_(aux, changes.map(function (change) {
        return logEntry_(opts, '', VIEW_LOG.FIELD_PREFIX + change.param, change.missing ? '' : change.old, change.now, VIEW_LOG.REASON);
      }));
      return { view: readViewSettings_(readConfigParams_(aux)) };
    });
  });
}

/**
 * 写参数块里一个参数；参数行不存在时追加在参数块最后一个参数的下一行（R31）。
 *
 * @param {GoogleAppsScript.Spreadsheet.Spreadsheet} aux 辅助表格
 * @param {string} paramName 参数名
 * @param {*} value 新值
 * @return {void}
 */
function writeOrAppendConfigParam_(aux, paramName, value) {
  const values = getConfigValues_(aux);
  const nameCol = buildHeaderIndex_(values[CONFIG_HEADER_ROW - 1] || [])[CONFIG_PARAM_HEADER];
  if (nameCol === undefined) {
    throw new Error(MODEL_ERROR_CODES.SHEET_STRUCTURE + ': ' + MODEL_MESSAGES.HEADER_MISSING + CONFIG_PARAM_HEADER);
  }
  let lastParamRow = CONFIG_HEADER_ROW;
  for (let r = CONFIG_HEADER_ROW; r < values.length; r++) {
    const key = cellText_(values[r], nameCol);
    if (key === paramName) {
      writeConfigParam_(aux, paramName, value);
      return;
    }
    if (key) {
      lastParamRow = r + 1;
    }
  }
  // 行列从 1 开始：参数名在 nameCol + 1 列，值在它右边一列
  aux.getSheetByName(AUX_SHEETS.CONFIG).getRange(lastParamRow + 1, nameCol + 1, 1, CONFIG_PARAM_VALUE_OFFSET + 1)
    .setValues([[paramName, value]]);
  CONFIG_VALUES_CACHE_.values = null;
}
