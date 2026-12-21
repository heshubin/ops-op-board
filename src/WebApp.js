/**
 * 网页应用入口：doGet 输出看板页面（index.html 模板 + 片段），api* 是前端 google.script.run 调用的接口。
 * 每个 api* 先识别访问者并查权限（R22），统一返回 {ok: true, data} 或 {ok: false, error: {code, message}}，
 * 不把堆栈返回给前端。
 *
 * @author William.He
 * @date 2026-11-30
 */

/**
 * 网页应用 GET 入口。无权限的访问者只看到无权限提示（R7）。
 *
 * @param {Object} e 请求事件
 * @return {GoogleAppsScript.HTML.HtmlOutput} 页面
 */
function doGet(e) {
  try {
    // 页面直接带上快照里的看板数据（U4）：打开就能画出时间轴，不用再等第二次请求。没有快照时由前端显示骨架再读
    const snapshot = readSnapshot_();
    const visitor = snapshot ? resolveVisitorFromPeople_(snapshot.peopleFull) : resolveVisitor_();
    if (!visitor.canView) {
      return messagePage_(MESSAGES.FORBIDDEN);
    }
    const template = HtmlService.createTemplateFromFile(PAGE_FILES.INDEX);
    template.bootJson = buildBootJson_(visitor, snapshot ? personalizeBoard_(snapshot, visitor) : null,
      snapshot ? snapshotIsStale_() : true);
    return template.evaluate()
      .setTitle(WEBAPP_TITLE)
      .addMetaTag(VIEWPORT_META.NAME, VIEWPORT_META.CONTENT);
  } catch (err) {
    // 堆栈只进执行日志，不返回给前端
    console.error('doGet 失败', err);
    return messagePage_(MESSAGES.INTERNAL);
  }
}

/**
 * 模板里引入片段：<?!= include_('css_main') ?>。以 _ 结尾，google.script.run 调不到（R22）。
 *
 * @param {string} name 片段文件名
 * @return {string} 片段内容
 */
function include_(name) {
  return HtmlService.createHtmlOutputFromFile(name).getContent();
}

/**
 * 页面启动数据：访问者、界面常量、标题，以及快照里的看板数据和它是否过时。
 * 写进 <script type="application/json">，把 < 转义，防止提前闭合标签。
 *
 * @param {Object} visitor 访问者
 * @param {?Object} data personalizeBoard_ 的结果，没有快照时为 null
 * @param {boolean} stale 快照是否过时（过时时前端先画出来，再在后台现读）
 * @return {string} JSON 文字
 */
function buildBootJson_(visitor, data, stale) {
  return JSON.stringify({
    visitor: publicVisitor_(visitor),
    title: WEBAPP_TITLE,
    subtitle: BOARD_SUBTITLE,
    ui: boardUiConstantsWithAdmin_(),
    data: data,
    stale: stale
  }).replace(/</g, '\\u003c');
}

/**
 * 看板数据（§8）。所有能看看板的人都可以调用；「显示全部」只对管理员生效。
 * 默认读快照（访问者用快照里的人员表识别，R25）；fresh 为 true（刷新按钮、保存后、快照过时）时现读表格并重建快照。
 *
 * @param {Object=} options showAll、fresh
 * @return {Object} {ok, data} 或 {ok: false, error}
 */
function apiGetBoardData(options) {
  const opts = options || {};
  const useSnapshot = !opts.fresh && !opts.showAll;
  let snapshot = null;
  return runApi_('apiGetBoardData', function (visitor) {
    requireViewer_(visitor);
    return buildBoardData_(visitor, { showAll: !!opts.showAll, fresh: !!opts.fresh, snapshot: snapshot });
  }, function () {
    snapshot = useSnapshot ? readSnapshot_() : null;
    return snapshot ? resolveVisitorFromPeople_(snapshot.peopleFull) : resolveVisitor_();
  });
}

/**
 * 快照版本号（U4）：开着的看板每分钟问一次，版本变了才在后台换数据；stale 表示表格改过、快照还没重建。
 * 只读脚本属性和缓存，不打开表格。
 *
 * @return {Object} {ok, data: {version, stale}} 或 {ok: false, error}
 */
function apiBoardVersion() {
  return runApi_('apiBoardVersion', function (visitor) {
    requireViewer_(visitor);
    const state = snapshotState_();
    return { version: state.builtFrom, stale: snapshotIsStale_(state) };
  }, function () { return resolveSnapshotVisitor_(); });
}

/**
 * 页头吉祥物点击动作组的帧条素材（Round 36 按需加载）：返回 CSS 变量声明串。
 * 不随首屏页面下发；前端首屏稳定后空闲预取并缓存到 sessionStorage，首次点击若未到达则先挥手过渡。
 * 只读脚本常量，不打开表格。
 *
 * @return {Object} {ok, data: string} 或 {ok: false, error}
 */
function apiGetMascotActs() {
  return runApi_('apiGetMascotActs', function (visitor) {
    requireViewer_(visitor);
    return MASCOT_ACT_ASSETS_CSS;
  }, function () { return resolveSnapshotVisitor_(); });
}

/**
 * 保存例会基线（§8.4、Q8），只有管理员。
 *
 * @return {Object} {ok, data: {date, count, replaced, previousDate}} 或 {ok: false, error}
 */
function apiSaveBaseline() {
  return runApi_('apiSaveBaseline', function (visitor) {
    requireAction_(visitor, ACTIONS.SAVE_BASELINE);
    return saveBaseline_(visitor.email);
  });
}

/**
 * api* 的统一外壳：识别访问者 → 执行 → 包装结果；出错时记执行日志，只返回错误码和说明。
 *
 * @param {string} name 接口名（写日志用）
 * @param {function(Object): *} work 业务逻辑，参数是访问者
 * @param {function(): Object=} resolver 识别访问者的方式，默认现读配置页（写接口一律用默认，R22）
 * @return {Object} {ok: true, data} 或 {ok: false, error: {code, message}}
 */
function runApi_(name, work, resolver) {
  try {
    return { ok: true, data: work((resolver || resolveVisitor_)()) };
  } catch (err) {
    console.error(name + ' 失败', err);
    return { ok: false, error: toApiError_(err) };
  }
}

/**
 * 把异常转成前端能显示的错误。自己抛的「CODE: 说明」原样给出说明，其他异常一律「服务暂时不可用」。
 *
 * @param {*} err 异常
 * @return {{code: string, message: string}} 错误码和说明
 */
function toApiError_(err) {
  const match = ERROR_TEXT_PATTERN.exec(String(err && err.message ? err.message : err));
  const known = match && (ERROR_CODES[match[1]] || MODEL_ERROR_CODES[match[1]] || WRITE_ERROR_CODES[match[1]]);
  if (!known) {
    return { code: ERROR_CODES.INTERNAL, message: MESSAGES.INTERNAL };
  }
  const error = { code: match[1], message: match[2] };
  // 写回冲突时带上表格里现在的值（§11），前端用它提示并刷新
  if (err && err.latest) {
    error.latest = err.latest;
  }
  return error;
}

/**
 * 只有一句提示的页面（无权限、出错）。
 *
 * @param {string} text 提示文字
 * @return {GoogleAppsScript.HTML.HtmlOutput} 页面
 */
function messagePage_(text) {
  return HtmlService.createHtmlOutput(wrapPage_('<p class="err">' + escapeHtml_(text) + '</p>')).setTitle(WEBAPP_TITLE);
}

/**
 * 提示页面的外壳和样式。
 *
 * @param {string} body 页面主体 HTML
 * @return {string} 完整 HTML
 */
function wrapPage_(body) {
  return '<!DOCTYPE html><html><head><meta charset="utf-8"><style>' +
    'body{font-family:"Segoe UI","PingFang SC","Microsoft YaHei",sans-serif;background:#f4f6fb;color:#1f2937;margin:0;padding:40px}' +
    '.card{max-width:520px;margin:0 auto;background:#fff;border-radius:12px;box-shadow:0 2px 12px rgba(15,23,42,.08);padding:28px 32px}' +
    'h1{font-size:20px;margin:0 0 6px}.sub{color:#6b7280;font-size:13px;margin:0 0 20px}.err{color:#b91c1c;font-weight:600}' +
    '</style></head><body><div class="card"><h1>' + escapeHtml_(WEBAPP_TITLE) + '</h1>' +
    '<p class="sub">' + escapeHtml_(BOARD_SUBTITLE) + '</p>' + body + '</div></body></html>';
}

/**
 * HTML 转义，防止表格里的文字被当成标签执行。
 *
 * @param {*} value 原始值
 * @return {string} 转义后的文字
 */
function escapeHtml_(value) {
  return String(value === undefined || value === null ? '' : value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}
