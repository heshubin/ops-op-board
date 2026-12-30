/**
 * Round 45 需求详情修改 Priority 单元测试（Node VM 加载真实源码，只 mock 表格和浏览器环境）。
 * 运行：node rounds/round-45/scripts/test_priority_edit.js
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

function envMocks() {
  return {
    PropertiesService: { getScriptProperties: function () { return { getProperty: function () { return ''; } }; } },
    ScriptApp: { getScriptId: function () { return ''; } }
  };
}

function makeServerContext() {
  const ctx = Object.assign({ console: console }, envMocks());
  vm.createContext(ctx);
  ['Constants.js', 'ConstantsWrite.js', 'WriteSupport.js', 'Permissions.js', 'WriteApi.js'].forEach(function (name) {
    vm.runInContext(src(name), ctx, { filename: name });
  });
  vm.runInContext([
    'function splitEmail_(text) {',
    '  const s = String(text || "").trim();',
    '  const i = s.indexOf("@");',
    '  return { full: s, local: i < 0 ? s : s.slice(0, i) };',
    '}',
    'function splitPersonNames_(text) {',
    '  return String(text || "").split("/").map(function (v) { return v.trim(); }).filter(Boolean);',
    '}',
    'function matchPersonName_(name, lookup) {',
    '  const person = (lookup.people || []).find(function (p) { return p.name === name; }) || null;',
    '  return { person: person, name: name };',
    '}',
    'function dateIso_(record, field) { return (record.dates && record.dates[field] && record.dates[field].text) || ""; }',
    'function effectiveEta_(record) { return record.effectiveEta || ""; }'
  ].join('\n'), ctx);
  return ctx;
}

function makeBrowserContext(allowedActions) {
  function fakeClassList() {
    const set = {};
    return {
      add: function (name) { set[name] = true; },
      remove: function (name) { delete set[name]; },
      contains: function (name) { return !!set[name]; },
      toggle: function (name, force) { if (force) { set[name] = true; } else { delete set[name]; } }
    };
  }
  function fakeNode(tag) {
    return {
      tagName: String(tag || 'div').toUpperCase(),
      children: [],
      dataset: {},
      style: {},
      classList: fakeClassList(),
      hidden: false,
      value: '',
      textContent: '',
      appendChild: function (child) { this.children.push(child); return child; },
      insertBefore: function (child) { this.children.unshift(child); return child; },
      setAttribute: function (key, value) { this[key] = value; }
    };
  }
  const state = { allowedActions: allowedActions || [] };
  const ctx = Object.assign({
    console: console,
    document: {
      body: fakeNode('body'),
      getElementById: function () { return null; },
      createElement: fakeNode
    },
    window: { addEventListener: function () {} },
    Option: function (text, value) { this.text = text; this.value = value; },
    setTimeout: function () { return 0; },
    clearTimeout: function () {},
    el: function (tag, cls, text) {
      const node = fakeNode(tag);
      if (cls) { node.className = cls; }
      if (text !== undefined && text !== null) { node.textContent = text; }
      return node;
    },
    append: function (parent, children) {
      (children || []).forEach(function (c) { if (c) { parent.appendChild(c); } });
      return parent;
    },
    isNil: function (v) { return v === null || v === undefined; },
    can: function (action) { return state.allowedActions.indexOf(action) >= 0; },
    fieldOptionsOf: function () { return { fromRule: false, values: [] }; },
    fmtOrDash: function (v) { return v || '—'; },
    updateDrawerSaveBar: function () {},
    renderPeopleList: function () {},
    setDrawerLayout: function () {},
    focusPanel: function () {},
    scheduleUpdateEdges: function () {},
    confirmModal: function () { return Promise.resolve(false); },
    opNode: function () { return fakeNode('span'); },
    statusPill: function () { return fakeNode('span'); },
    SE: { dirty: false, number: '' },
    DR: {},
    OB: { T: {}, ui: { SECTIONS: {}, SECTION_KEY: {}, UX3: { TEXT: {} }, VIEW: {} }, data: { people: [], groups: [] }, itemsById: {} },
    WR: null,
    WT: null
  }, envMocks());
  vm.createContext(ctx);
  ['Constants.js', 'ConstantsWrite.js', 'ConstantsUiWrite.js'].forEach(function (name) {
    vm.runInContext(src(name), ctx, { filename: name });
  });
  ctx.WR = vm.runInContext('uiWriteConstants_()', ctx);
  ctx.WT = vm.runInContext('uiWriteTexts_()', ctx);
  ctx.OB.T = {
    PRIORITY: 'Priority', NAME: 'Project Name', STATUS: '状态', CONFIRM_DUE: '确认截止', PLAN_START: '计划开始',
    TECH: 'Tech Owner', MAN_DAYS: '人天', NUMBER: '编号', OWNER: 'Project Owner', SECTION: '分区', COMMENT: 'Comment',
    NONE_TEXT: '—', ADHOC: 'Adhoc', CLOSED_TAG: '已归档', PAREN_L: '（', PAREN_R: '）'
  };
  vm.runInContext(extractScript(src('js_dialogs.html')), ctx, { filename: 'js_dialogs.html' });
  vm.runInContext(extractScript(src('js_drawer_save.html')), ctx, { filename: 'js_drawer_save.html' });
  return { ctx: ctx, state: state };
}

function testConstantsAndPermissions() {
  const ctx = makeServerContext();
  const A = vm.runInContext('ACTIONS', ctx);
  const tech = vm.runInContext('TECH_ACTIONS', ctx);
  const biz = vm.runInContext('BIZ_ACTIONS', ctx);
  const ownOnly = vm.runInContext('OWN_ONLY_ACTIONS', ctx);
  const spec = vm.runInContext('WRITABLE_FIELDS.PRIORITY', ctx);
  const field = vm.runInContext('FIELD.PRIORITY', ctx);
  const kind = vm.runInContext('WRITE_KIND.PRIORITY', ctx);
  const limits = vm.runInContext('WRITE_LIMITS', ctx);
  assert.strictEqual(spec.field, field, 'Priority 写到 OP List 的 Priority 列');
  assert.strictEqual(spec.action, A.EDIT_PRIORITY);
  assert.strictEqual(spec.kind, kind);
  assert(tech.indexOf(A.EDIT_PRIORITY) >= 0, '技术组可以改优先级');
  assert(biz.indexOf(A.EDIT_PRIORITY) >= 0, '业务可以改优先级');
  assert(ownOnly.indexOf(A.EDIT_PRIORITY) >= 0, '业务仅限自己的需求');
  assert.strictEqual(limits.MIN_PRIORITY, 1);
  assert.strictEqual(limits.MAX_PRIORITY, 100);
  assert.strictEqual(A.EDIT_PRIORITY === 'EDIT_PRIORITY', true);

  const lookup = {
    people: [
      { name: 'William', email: 'william.he@yamibuy.com' },
      { name: 'Claire', email: 'claire@yamibuy.com' }
    ]
  };
  const roles = vm.runInContext('ROLES', ctx);
  const admin = { role: roles.ADMIN, email: 'william.he@yamibuy.com' };
  const technician = { role: roles.TECH, email: 'tech@yamibuy.com' };
  const bizUser = { role: roles.BIZ, email: 'william.he@yamibuy.com' };
  const readonly = { role: roles.READONLY, email: 'viewer@yamibuy.com' };
  assert.strictEqual(ctx.canActOnItem_(admin, A.EDIT_PRIORITY, 'Claire', lookup), true, '管理员可改任意需求');
  assert.strictEqual(ctx.canActOnItem_(technician, A.EDIT_PRIORITY, 'Claire', lookup), true, '技术组可改任意需求');
  assert.strictEqual(ctx.canActOnItem_(bizUser, A.EDIT_PRIORITY, 'William', lookup), true, '业务可改自己的需求');
  assert.strictEqual(ctx.canActOnItem_(bizUser, A.EDIT_PRIORITY, 'Claire', lookup), false, '业务不能改别人的需求');
  assert.strictEqual(ctx.canActOnItem_(readonly, A.EDIT_PRIORITY, 'William', lookup), false, '只读不能改优先级');
  console.log('PASS 权限：管理员/技术组/业务本人可改，业务他人与只读拒绝');
}

function testNormalizeAndValidate() {
  const ctx = makeServerContext();
  const spec = vm.runInContext('WRITABLE_FIELDS.PRIORITY', ctx);
  assert.strictEqual(ctx.normalizeOldValue_(spec, ' 70.0 '), '70');
  assert.strictEqual(ctx.normalizeOldValue_(spec, '70.50'), '70.5');
  assert.strictEqual(ctx.normalizeOldValue_(spec, ''), '');
  assert.strictEqual(ctx.normalizeOldValue_(spec, 'abc'), 'abc');
  assert.strictEqual(ctx.currentFieldValue_({ priority: 70, priorityText: '070' }, spec), '70');
  assert.strictEqual(ctx.currentFieldValue_({ priority: 70.5, priorityText: '70.50' }, spec), '70.5');
  assert.strictEqual(ctx.currentFieldValue_({ priority: null, priorityText: 'abc' }, spec), 'abc');
  assert.strictEqual(ctx.parseNewValue_(spec, '70', null), '70');
  assert.strictEqual(ctx.parseNewValue_(spec, '70.50', null), '70.5');
  assert.strictEqual(ctx.parseNewValue_(spec, '', null), '', '留空允许，表示不设优先级');
  assert.strictEqual(ctx.parseNewValue_(spec, '   ', null), '', '纯空格按留空处理');
  assert.strictEqual(ctx.parseNewValue_(spec, '1', null), '1');
  assert.strictEqual(ctx.parseNewValue_(spec, '100', null), '100');
  ['0', '-1', '101', 'abc', 'NaN', 'Infinity'].forEach(function (bad) {
    assert.throws(function () { ctx.parseNewValue_(spec, bad, null); }, /1–100/, '非法优先级应被拒绝：' + bad);
  });
  console.log('PASS 校验与归一化：1–100、小数、留空、非法值时拒绝');
}

function makeWriteModel(priorityColumnIndex) {
  const writes = [];
  const cell = {
    value: null,
    cleared: false,
    format: '',
    setValue: function (v) { this.value = v; writes.push({ op: 'setValue', value: v, cell: this }); return this; },
    clearContent: function () { this.cleared = true; writes.push({ op: 'clearContent', cell: this }); return this; },
    setNumberFormat: function (f) { this.format = f; return this; }
  };
  const displayRow = [];
  for (let i = 0; i < 10; i++) { displayRow.push(''); }
  displayRow[priorityColumnIndex] = '70';
  const model = {
    timeZone: 'Asia/Shanghai',
    grid: {
      fieldIndex: { PRIORITY: priorityColumnIndex, STATUS: 1 },
      display: [displayRow]
    },
    sheet: {
      lastRow: 2,
      getRange: function (row, col) {
        cell.row = row;
        cell.col = col;
        return cell;
      }
    }
  };
  return { model: model, writes: writes, cell: cell };
}

function testWriteFieldValue() {
  const ctx = makeServerContext();
  const spec = vm.runInContext('WRITABLE_FIELDS.PRIORITY', ctx);
  const w = makeWriteModel(8);
  const record = { rowNumber: 1, number: '859', priority: 70, priorityText: '70' };
  const result = ctx.writeFieldValue_(w.model, record, spec, '85');
  assert.strictEqual(result.key, 'PRIORITY');
  assert.strictEqual(result.oldText, '70');
  assert.strictEqual(result.newText, '85');
  assert.strictEqual(w.cell.col, 9, '按表头名定位：Priority 在第 9 列');
  assert.strictEqual(w.cell.value, 85, 'Priority 以数字写入');
  assert.strictEqual(w.cell.format, 'General');

  const w2 = makeWriteModel(4);
  const cleared = ctx.writeFieldValue_(w2.model, record, spec, '');
  assert.strictEqual(cleared.newText, '');
  assert.strictEqual(w2.cell.cleared, true, '留空时清空 Priority 单元格');
  console.log('PASS 写表：按表头定位、数字写入、留空清空');
}

function testCheckFieldChanges() {
  const ctx = makeServerContext();
  const lookup = {
    people: [
      { name: 'William', email: 'william.he@yamibuy.com' },
      { name: 'Claire', email: 'claire@yamibuy.com' }
    ]
  };
  const record = {
    rowNumber: 1, number: '859', name: '[TEST] 优先级', owner: 'William', priority: 70, priorityText: '70', dates: {}
  };
  const roles = vm.runInContext('ROLES', ctx);
  const spec = vm.runInContext('WRITABLE_FIELDS.PRIORITY', ctx);
  const admin = { role: roles.ADMIN, email: 'william.he@yamibuy.com' };
  const bizOwn = { role: roles.BIZ, email: 'william.he@yamibuy.com' };
  const bizOther = { role: roles.BIZ, email: 'claire@yamibuy.com' };
  const changes = [{ key: 'PRIORITY', spec: spec, oldValue: '70', newValue: '85' }];
  const ok = ctx.checkFieldChanges_(admin, record, changes, lookup);
  assert.deepStrictEqual(Array.from(ok), ['85']);
  const bizOk = ctx.checkFieldChanges_(bizOwn, record, changes, lookup);
  assert.strictEqual(bizOk[0], '85', '业务本人可改自己的需求');
  assert.throws(function () { ctx.checkFieldChanges_(bizOther, record, changes, lookup); }, /FORBIDDEN/,
    '业务不能改别人的需求');
  let conflict = null;
  try {
    ctx.checkFieldChanges_(admin, record, [{ key: 'PRIORITY', spec: spec, oldValue: '60', newValue: '85' }], lookup);
  } catch (err) {
    conflict = err;
  }
  assert(conflict && /CONFLICT/.test(conflict.message), '旧值不一致时冲突');
  assert(conflict.latest, '冲突错误带 latest 给前端');
  assert.strictEqual(conflict.latest.priority, 70, '冲突返回最新 Priority');
  assert.strictEqual(conflict.latest.priorityText, '70');
  assert.throws(function () {
    ctx.checkFieldChanges_(admin, record, [{ key: 'PRIORITY', spec: spec, oldValue: '70', newValue: '120' }], lookup);
  }, /1–100/, '非法值应拒绝');
  const cleared = ctx.checkFieldChanges_(admin, record, [{ key: 'PRIORITY', spec: spec, oldValue: '70', newValue: '' }], lookup);
  assert.strictEqual(cleared[0], '', '允许清空');
  console.log('PASS 保存校验：角色/本人限制、冲突提示、非法值拒绝、清空允许');
}

function testFrontendFieldAndMapping() {
  const b = makeBrowserContext();
  const item = {
    id: 'test-859', number: '859', closed: false, name: '[TEST] 优先级', priority: 70, priorityText: '70',
    status: '3.待开发', confirmDue: '', planStart: '', effectiveEta: '', manDays: '', techOwner: '',
    canEditName: true, canEditPriority: true, hasDetails: false, canEditConfirmDue: false
  };
  b.ctx.testItem = item;
  const fields = vm.runInContext('drawerFields(testItem)', b.ctx);
  const row = fields.children.find(function (r) { return r.dataset && r.dataset.field === 'PRIORITY'; });
  assert(row, '修改区应渲染 Priority 行');
  const def = vm.runInContext('DR.defs', b.ctx).find(function (d) { return d.key === 'PRIORITY'; });
  assert(def && def.input, 'Priority 输入框存在');
  assert.strictEqual(def.input.type, 'number');
  assert.strictEqual(def.input.min, '1');
  assert.strictEqual(def.input.max, '100');
  assert.strictEqual(def.input.value, '70');
  assert.strictEqual(def.input.disabled, false, '有权限时输入框可编辑');
  assert.strictEqual(row.children[3].textContent, b.ctx.WT.PRIORITY_HINT, '带 Priority 提示');
  assert.strictEqual(vm.runInContext('drawerFieldValue(testItem, WR.FIELD_KEYS.PRIORITY)', b.ctx), '70');

  const readonlyItem = Object.assign({}, item, { canEditPriority: false });
  b.ctx.readonlyItem = readonlyItem;
  vm.runInContext('drawerFields(readonlyItem)', b.ctx);
  const readonlyDef = vm.runInContext('DR.defs', b.ctx).find(function (d) { return d.key === 'PRIORITY'; });
  assert.strictEqual(readonlyDef.input.disabled, true, '无权限时 Priority 输入框禁用');

  const blankItem = Object.assign({}, item, { priority: null, priorityText: '' });
  b.ctx.blankItem = blankItem;
  assert.strictEqual(vm.runInContext('drawerFieldValue(blankItem, WR.FIELD_KEYS.PRIORITY)', b.ctx), '');

  b.ctx.mapItem = { priority: 70, priorityText: '70' };
  vm.runInContext('applyFieldToItem(mapItem, WR.FIELD_KEYS.PRIORITY, "85.5")', b.ctx);
  assert.strictEqual(b.ctx.mapItem.priority, 85.5);
  assert.strictEqual(b.ctx.mapItem.priorityText, '85.5');
  vm.runInContext('applyFieldToItem(mapItem, WR.FIELD_KEYS.PRIORITY, "")', b.ctx);
  assert.strictEqual(b.ctx.mapItem.priority, null, '清空后 priority 为 null');
  assert.strictEqual(b.ctx.mapItem.priorityText, '');
  console.log('PASS 前端：Priority 行与提示、权限禁用、值映射与清空');
}

function testSyntax() {
  const files = [
    'ConstantsWrite.js', 'WriteSupport.js', 'BoardData.js', 'ConstantsUiWrite.js', 'js_dialogs.html', 'js_drawer_save.html'
  ];
  files.forEach(function (name) {
    const text = src(name);
    if (name.endsWith('.html')) {
      const scripts = text.match(/<script>([\s\S]*?)<\/script>/g) || [];
      assert(scripts.length > 0, name + ' 应有 script');
      scripts.forEach(function (block) {
        new Function(block.replace(/^<script>/, '').replace(/<\/script>$/, ''));
      });
    } else {
      new Function(text);
    }
  });
  console.log('PASS 语法解析：改动文件全部通过');
}

testConstantsAndPermissions();
testNormalizeAndValidate();
testWriteFieldValue();
testCheckFieldChanges();
testFrontendFieldAndMapping();
testSyntax();
console.log('ALL PASS (6 groups)');
