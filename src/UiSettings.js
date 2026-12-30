/**
 * 界面设置（Round 44）：配置页参数块里的「开机欢迎动画」，管理员在「设置 → 界面」里切换，全员共用。
 * 参数行不存在、值为空或不认识时按默认开启处理，避免升级后误关；第一次保存时在参数块末尾追加参数行。
 *
 * @author William.He
 * @date 2026-12-30
 */

/**
 * 读界面设置。
 *
 * @param {Object<string, *>} params readConfigParams_ 的结果
 * @return {{welcomeAnimation: boolean}} 界面开关（true = 开启）
 */
function readUiSettings_(params) {
  return {
    welcomeAnimation: uiToggleParam_(params[UI_PARAMS.WELCOME_ANIMATION], UI_DEFAULTS.welcomeAnimation)
  };
}

/**
 * 一个开关参数：只认「开启」「关闭」（兼容 true / false），其他值用默认值。
 *
 * @param {*} raw 参数块里的值
 * @param {boolean} fallback 默认值
 * @return {boolean} 开关状态
 */
function uiToggleParam_(raw, fallback) {
  const text = String(raw === undefined || raw === null ? '' : raw).trim();
  if (text === UI_VALUES.ON || text.toLowerCase() === 'true') {
    return true;
  }
  if (text === UI_VALUES.OFF || text.toLowerCase() === 'false') {
    return false;
  }
  return fallback;
}

/**
 * 校验设置面板传来的界面设置，不合法就报错（不悄悄改成默认值）。
 *
 * @param {Object} input 前端输入：welcomeAnimation
 * @return {{welcomeAnimation: boolean}} 整理后的界面设置
 */
function normalizeUiSettings_(input) {
  const source = input && typeof input === 'object' ? input : {};
  if (typeof source.welcomeAnimation !== 'boolean') {
    throw invalidError_(UI_MESSAGES.WELCOME_INVALID);
  }
  return { welcomeAnimation: source.welcomeAnimation };
}

/**
 * 管理员保存界面设置：写变了的参数和配置页里还没有的参数行，记日志；返回最新的界面设置。
 *
 * @param {Object} input welcomeAnimation
 * @return {Object} {ok, data: {ui}} 或 {ok: false, error}
 */
function apiSaveUiSettings(input) {
  return runApi_('apiSaveUiSettings', function (visitor) {
    requireAction_(visitor, ACTIONS.EDIT_CONFIG);
    const next = normalizeUiSettings_(input);
    return withScriptLock_(function () {
      const aux = openAux_();
      const params = readConfigParams_(aux);
      const before = readUiSettings_(params);
      const opts = runOpts_(LOG_SOURCES.BOARD, visitor.email);
      const param = UI_PARAMS.WELCOME_ANIMATION;
      const missing = !Object.prototype.hasOwnProperty.call(params, param);
      if (missing || before.welcomeAnimation !== next.welcomeAnimation) {
        const oldText = missing ? '' : (before.welcomeAnimation ? UI_VALUES.ON : UI_VALUES.OFF);
        const nowText = next.welcomeAnimation ? UI_VALUES.ON : UI_VALUES.OFF;
        writeOrAppendConfigParam_(aux, param, nowText);
        appendChangeLog_(aux, [logEntry_(opts, '', UI_LOG.FIELD_PREFIX + param, oldText, nowText, UI_LOG.REASON)]);
      }
      return { ui: readUiSettings_(readConfigParams_(aux)) };
    });
  });
}
