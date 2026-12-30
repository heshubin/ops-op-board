/**
 * Round 44 界面设置与开机动画开关单元测试（Node VM 加载真实源码，只 mock 表格和浏览器环境）。
 * 运行：node rounds/round-44/scripts/test_ui_settings.js
 *
 * @author William.He
 */
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const assert = require('assert');

const root = path.resolve(__dirname, '../../..');
const src = function (name) { return fs.readFileSync(path.join(root, 'src', name), 'utf8'); };

function extractScript(html) {
  const match = html.match(/<script>([\s\S]*?)<\/script>/);
  assert(match, '找不到 <script> 块');
  return match[1];
}

function makeUiContext(initialParams) {
  const state = { params: Object.assign({}, initialParams), writes: [], logs: [], required: [] };
  const ctx = {
    console,
    UI_PARAMS: { WELCOME_ANIMATION: '开机欢迎动画' },
    UI_DEFAULTS: { welcomeAnimation: true },
    UI_VALUES: { ON: '开启', OFF: '关闭' },
    UI_MESSAGES: { WELCOME_INVALID: '开机欢迎动画只能是开启或关闭' },
    UI_LOG: { FIELD_PREFIX: '界面设置：', REASON: '管理员修改界面设置' },
    LOG_SOURCES: { BOARD: '看板' },
    ACTIONS: { EDIT_CONFIG: 'EDIT_CONFIG' },
    invalidError_: function (message) { return new Error('INVALID: ' + message); },
    requireAction_: function (visitor, action) { state.required.push({ visitor: visitor, action: action }); },
    runApi_: function (name, work) {
      try {
        return { ok: true, data: work({ email: 'william.he@yamibuy.com' }) };
      } catch (err) {
        return { ok: false, error: err.message };
      }
    },
    withScriptLock_: function (work) { return work(); },
    openAux_: function () { return { id: 'aux' }; },
    readConfigParams_: function () { return Object.assign({}, state.params); },
    runOpts_: function () { return { logSource: '看板', operator: 'william.he@yamibuy.com' }; },
    writeOrAppendConfigParam_: function (aux, param, value) {
      state.writes.push({ aux: aux, param: param, value: value });
      state.params[param] = value;
    },
    appendChangeLog_: function (aux, entries) { state.logs = state.logs.concat(entries); },
    logEntry_: function (opts, number, field, oldValue, newValue, reason) {
      return { opts: opts, number: number, field: field, oldValue: oldValue, newValue: newValue, reason: reason };
    }
  };
  vm.createContext(ctx);
  vm.runInContext(src('UiSettings.js'), ctx);
  return { ctx: ctx, state: state };
}

function testReadDefaultsAndValues() {
  const t = makeUiContext({});
  assert.strictEqual(t.ctx.readUiSettings_(t.state.params).welcomeAnimation, true, '参数缺失默认开启');
  assert.strictEqual(t.ctx.readUiSettings_({ '开机欢迎动画': '关闭' }).welcomeAnimation, false);
  assert.strictEqual(t.ctx.readUiSettings_({ '开机欢迎动画': '开启' }).welcomeAnimation, true);
  assert.strictEqual(t.ctx.readUiSettings_({ '开机欢迎动画': 'false' }).welcomeAnimation, false, '兼容英文 false');
  assert.strictEqual(t.ctx.readUiSettings_({ '开机欢迎动画': '不认识' }).welcomeAnimation, true, '非法值回落默认开启');
  console.log('PASS 界面设置读取：缺失/非法默认开启，关闭/开启正确识别');
}

function testSaveRequiresAdminAndWritesMissingRow() {
  const t = makeUiContext({});
  const res = t.ctx.apiSaveUiSettings({ welcomeAnimation: false });
  assert.strictEqual(t.state.required.length, 1);
  assert.strictEqual(t.state.required[0].action, 'EDIT_CONFIG', '保存必须经过 EDIT_CONFIG 权限校验');
  assert.strictEqual(res.ok, true);
  assert.strictEqual(res.data.ui.welcomeAnimation, false);
  assert.deepStrictEqual(t.state.writes, [{ aux: { id: 'aux' }, param: '开机欢迎动画', value: '关闭' }]);
  assert.strictEqual(t.state.logs.length, 1);
  assert.strictEqual(t.state.logs[0].oldValue, '', '首次追加参数行，改前值为空');
  assert.strictEqual(t.state.logs[0].newValue, '关闭');
  console.log('PASS 首次保存关闭：写参数行并记日志');
}

function testSaveOnlyWritesWhenChanged() {
  const t = makeUiContext({ '开机欢迎动画': '关闭' });
  t.ctx.apiSaveUiSettings({ welcomeAnimation: false });
  assert.strictEqual(t.state.writes.length, 0, '值没变不写表格');
  assert.strictEqual(t.state.logs.length, 0, '值没变不记日志');
  t.ctx.apiSaveUiSettings({ welcomeAnimation: true });
  assert.strictEqual(t.state.writes.length, 1);
  assert.strictEqual(t.state.writes[0].value, '开启');
  assert.strictEqual(t.state.logs[0].oldValue, '关闭');
  assert.strictEqual(t.state.logs[0].newValue, '开启');
  console.log('PASS 重复保存不写，关闭改开启写参数并记录旧值');
}

function testSaveRejectsInvalidInput() {
  const t = makeUiContext({});
  const res = t.ctx.apiSaveUiSettings({ welcomeAnimation: '关闭' });
  assert.strictEqual(res.ok, false, '非布尔值必须报错');
  assert(res.error.indexOf('只能是开启或关闭') >= 0);
  assert.strictEqual(t.state.writes.length, 0, '校验失败不能写表格');
  console.log('PASS 非法输入被拒绝且不写表格');
}

function makeWelcomeContext(data) {
  const state = { timers: 0, started: 0 };
  const ctx = {
    console,
    OB: { mascot: {}, data: data, ui: { UX3: { WELCOME_MIN_WIDTH: 640 } } },
    mascotReduced_: function () { return false; },
    document: { hidden: false, getElementById: function () { return { id: 'hdr-mascot' }; }, body: { classList: { add: function () {}, remove: function () {} } } },
    window: { innerWidth: 1200 },
    setTimeout: function () { state.timers += 1; return 1; },
    clearTimeout: function () {},
    performance: { now: function () { return 0; } }
  };
  vm.createContext(ctx);
  vm.runInContext(extractScript(src('js_mascot_welcome.html')), ctx);
  // 让定时器立即执行时只记录「尝试启动」，不真的建 DOM
  ctx.mascotStartWelcome_ = function () { state.started += 1; };
  return { ctx: ctx, state: state };
}

function testWelcomeGate() {
  const off = makeWelcomeContext({ uiDefaults: { welcomeAnimation: false } });
  off.ctx.OB.mascot.maybeWelcome();
  assert.strictEqual(off.state.timers, 0, '管理员关闭后不安排欢迎动画定时器');

  const on = makeWelcomeContext({ uiDefaults: { welcomeAnimation: true } });
  on.ctx.OB.mascot.maybeWelcome();
  assert.strictEqual(on.state.timers, 1, '管理员开启时正常安排欢迎动画');

  const legacy = makeWelcomeContext({});
  legacy.ctx.OB.mascot.maybeWelcome();
  assert.strictEqual(legacy.state.timers, 1, '旧快照没有 uiDefaults 时默认开启，保持原有行为');

  const reduced = makeWelcomeContext({ uiDefaults: { welcomeAnimation: true } });
  reduced.ctx.mascotReduced_ = function () { return true; };
  reduced.ctx.OB.mascot.maybeWelcome();
  assert.strictEqual(reduced.state.timers, 0, '减弱动效仍跳过欢迎动画');
  console.log('PASS 开机欢迎动画开关：关闭不播、开启正常、旧快照默认开启、减弱动效回归');
}

function testSyntax() {
  ['UiSettings.js', 'SettingsPanel.js', 'BoardData.js', 'ConstantsUx3.js', 'ConstantsUiUx3.js'].forEach(function (name) {
    new Function(src(name));
  });
  new Function(extractScript(src('js_settings.html')));
  new Function(extractScript(src('js_mascot_welcome.html')));
  console.log('PASS 改动文件脚本语法解析通过');
}

testReadDefaultsAndValues();
testSaveRequiresAdminAndWritesMissingRow();
testSaveOnlyWritesWhenChanged();
testSaveRejectsInvalidInput();
testWelcomeGate();
testSyntax();
