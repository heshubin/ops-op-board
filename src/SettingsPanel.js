/**
 * 「设置」弹窗的数据（U8、D26、D27）：汇总邮件、显示范围、人员与权限、数据源。
 * - 快照里给管理员带一份（buildUx3Base_ 的 adminSettings），点「设置」时先用它立即画出弹窗，后台再调 apiGetSettings 刷新；
 *   personalizeBoard_ 对非管理员删掉这一份（里面有邮箱）。
 * - 显示范围（viewDefaults）和分组（groups，不含邮箱）所有人都有：打开看板、点「今天」、例会回顾、Tech Owner 候选要用。
 *
 * @author William.He
 * @date 2026-12-08
 */

/**
 * 设置弹窗需要的全部内容：邮件设置（原有字段不变）、显示范围、人员表和版本号、分组、角色选项、数据源、读取时间。
 *
 * @param {GoogleAppsScript.Spreadsheet.Spreadsheet} aux 辅助表格
 * @param {GoogleAppsScript.Spreadsheet.Spreadsheet} source 数据源表格
 * @return {Object} 设置内容
 */
function adminSettingsPayload_(aux, source) {
  const params = readConfigParams_(aux);
  return Object.assign(settingsPayload_(aux), peoplePayload_(readPeopleTable_(aux)), {
    view: readViewSettings_(params),
    ui: readUiSettings_(params),
    roles: peopleRoleOptions_(),
    source: sourceInfo_(source, aux),
    readAt: Utilities.formatDate(new Date(), CHINA_TIME_ZONE, DATETIME_FORMAT)
  });
}

/**
 * 当前连接的数据源和辅助表格：名称和链接（D26：只显示，不提供切换）。
 *
 * @param {GoogleAppsScript.Spreadsheet.Spreadsheet} source 数据源表格
 * @param {GoogleAppsScript.Spreadsheet.Spreadsheet} aux 辅助表格
 * @return {{sourceName: string, sourceUrl: string, auxName: string, auxUrl: string, note: string}} 数据源
 */
function sourceInfo_(source, aux) {
  return {
    sourceName: source.getName(),
    sourceUrl: SPREADSHEET_URL_PREFIX + SOURCE_SPREADSHEET_ID,
    auxName: aux.getName(),
    auxUrl: SPREADSHEET_URL_PREFIX + AUX_SPREADSHEET_ID,
    note: sourceInfoNote_()
  };
}

/**
 * 数据源页的说明文字：按环境区分（D26 只显示，不提供切换）。
 *
 * @return {string} 说明
 */
function sourceInfoNote_() {
  return isProdEnv_() ?
    '正式环境：当前连接正式数据源和正式辅助表格（只读展示，不提供切换）' :
    '测试环境：当前连接测试副本和测试辅助表格（只读展示，不提供切换）';
}

/**
 * 看板数据里本轮新增的部分：显示范围、分组（所有人），以及管理员用的设置内容（快照里存一份）。
 * Perf.js 的分段计时传进来的 board 没有 source、params，这时设置内容为 null、显示范围用默认值。
 *
 * @param {Object} board computeBoard_ 的结果
 * @return {{viewDefaults: Object, uiDefaults: Object, groups: Array<Object>, adminSettings: ?Object}} 新增字段
 */
function buildUx3Base_(board) {
  let adminSettings = null;
  if (board.source && board.aux) {
    try {
      adminSettings = adminSettingsPayload_(board.aux, board.source);
    } catch (err) {
      // 设置内容读不出（例如配置页表头被改坏）时不影响看板本身：管理员点「设置」时会现读并看到错误
      console.error('快照里的设置内容读取失败', err);
    }
  }
  return {
    viewDefaults: readViewSettings_(board.params || {}),
    uiDefaults: readUiSettings_(board.params || {}),
    groups: groupsPayload_(board.people),
    adminSettings: adminSettings
  };
}

/**
 * 管理员看设置（设置弹窗后台刷新用）。原有字段 frequency、weekday、hour、recipients、lastPeriod、options 不变。
 *
 * @return {Object} {ok, data} 或 {ok: false, error}
 */
function apiGetSettings() {
  return runApi_('apiGetSettings', function (visitor) {
    requireAction_(visitor, ACTIONS.EDIT_CONFIG);
    return adminSettingsPayload_(openAux_(), openSource_());
  });
}
