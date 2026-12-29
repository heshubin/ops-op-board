/**
 * Round 43 自动编号流程单元测试（Node VM 加载真实源码，只 mock 表格和依赖）。
 * 运行：node rounds/round-43/scripts/test_auto_number_flow.js
 *
 * @author William.He
 */
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const assert = require('assert');

const root = path.resolve(__dirname, '../../..');
const triggerSource = fs.readFileSync(path.join(root, 'src/Triggers.js'), 'utf8');
const boardSource = fs.readFileSync(path.join(root, 'src/BoardData.js'), 'utf8');

function makeTriggerContext() {
  const calls = { assign: 0, log: 0, applyStatus: 0, scanAdhoc: 0, safeAssign: 0 };
  const ctx = {
    console,
    LOG_SOURCES: { SHEET: '表格', BOARD: '看板', SCHEDULED: '定时任务' },
    LOG_PLACEHOLDERS: { UNKNOWN_USER: '(未知)' },
    FIELD: { NAME: 'name', STATUS: 'status', NUMBER: 'number' },
    SOURCE_HEADER_ROW: 1,
    AUTO_NUMBER_CHANGE_TYPES: ['INSERT_ROW', 'REMOVE_ROW', 'SORT'],
    assignedResult: { assigned: [], counter: 0 },
    runOpts_: function () { return { logSource: '表格', operator: 'test' }; },
    editorEmail_: function () { return 'test@yamibuy.com'; },
    buildFieldIndex_: function () { return { number: 0, name: 2, status: 6 }; },
    assignMissingNumbersSafely_: function () { calls.safeAssign += 1; return { assigned: [], counter: 0 }; },
    assignMissingNumbers_: function () { calls.assign += 1; return ctx.assignedResult; }
  };
  vm.createContext(ctx);
  vm.runInContext(triggerSource, ctx);
  // 覆盖源码里声明的函数，避免真的读写表格
  ctx.logSheetEdit_ = function () { calls.log += 1; };
  ctx.applyStatusEdits_ = function () { calls.applyStatus += 1; };
  ctx.scanAdhocSafely_ = function () { calls.scanAdhoc += 1; };
  return { ctx: ctx, calls: calls };
}

function makeEditEvent(col) {
  const headerRow = ['编号', 'Function', 'Project Name', 'Priority', 'Project Owner', 'OP No.', 'Status'];
  const sheet = {
    getLastColumn: function () { return headerRow.length; },
    getRange: function () { return { getValues: function () { return [headerRow]; } }; }
  };
  return {
    range: {
      getSheet: function () { return sheet; },
      getRow: function () { return 112; },
      getLastRow: function () { return 112; },
      getColumn: function () { return col; },
      getLastColumn: function () { return col; }
    },
    source: { getId: function () { return 'source-id'; } },
    user: { email: 'test@yamibuy.com' }
  };
}

function testEditOnlyPriorityStillAssigns() {
  const t = makeTriggerContext();
  t.ctx.handleOpListEdit_(makeEditEvent(4), makeEditEvent(4).range.getSheet());
  assert.strictEqual(t.calls.assign, 1, '只改 Priority 也必须补编号');
  assert.strictEqual(t.calls.applyStatus, 0, '没改 Status 不归档/移动');
  assert.strictEqual(t.calls.scanAdhoc, 0, '没补新号且没改名称/状态，不扫描 Adhoc');
  console.log('PASS 编辑非名称/状态列也会触发补编号');
}

function testAssignedNumberScansAdhoc() {
  const t = makeTriggerContext();
  t.ctx.assignedResult = { assigned: [{ row: 112, number: 6653 }], counter: 6653 };
  t.ctx.handleOpListEdit_(makeEditEvent(4), makeEditEvent(4).range.getSheet());
  assert.strictEqual(t.calls.assign, 1);
  assert.strictEqual(t.calls.scanAdhoc, 1, '补出新编号后要扫描 Adhoc 区');
  console.log('PASS 补出新编号后触发 Adhoc 扫描');
}

function testStatusEditStillArchives() {
  const t = makeTriggerContext();
  t.ctx.handleOpListEdit_(makeEditEvent(7), makeEditEvent(7).range.getSheet());
  assert.strictEqual(t.calls.assign, 1);
  assert.strictEqual(t.calls.applyStatus, 1, '改 Status 仍要归档/移动');
  assert.strictEqual(t.calls.scanAdhoc, 1, '改 Status 仍要扫描 Adhoc');
  console.log('PASS 改 Status 先补编号再归档/移动');
}

function testStructureChangeOnlySelectedTypes() {
  const t = makeTriggerContext();
  t.ctx.numberRowsAfterStructureChange_({ changeType: 'INSERT_ROW' });
  t.ctx.numberRowsAfterStructureChange_({ changeType: 'SORT' });
  t.ctx.numberRowsAfterStructureChange_({ changeType: 'FORMAT' });
  assert.strictEqual(t.calls.safeAssign, 2, '只有插入行/排序等结构变更补编号，格式变更不补');
  console.log('PASS onChange 只在插入/删除/排序等结构变更补编号');
}

function testBoardRefreshFallback() {
  const ctx = {
    console,
    ACTIONS: { EDIT_STATUS: 'EDIT_STATUS' },
    LOG_SOURCES: { BOARD: '看板' },
    canPerform_: function (visitor, action) { return visitor.role === 'admin' || visitor.role === 'tech'; },
    assignMissingNumbersSafely_: function () { ctx.assignCalls += 1; return { assigned: [], counter: 0 }; },
    runOpts_: function () { return { logSource: '看板', operator: 'test' }; },
    personalizeBoard_: function (base) { return base; },
    buildBoardBase_: function (computed, showAll) { return { computed: computed, showAll: showAll }; },
    computeBoard_: function () { return { fresh: true }; },
    readSnapshot_: function () { return null; },
    buildSnapshot_: function () { return { snapshot: true }; },
    assignCalls: 0
  };
  vm.createContext(ctx);
  vm.runInContext(boardSource, ctx);
  // 覆盖源码里声明的函数，避免真的读写表格
  ctx.personalizeBoard_ = function (base) { return base; };
  ctx.buildBoardBase_ = function (computed, showAll) { return { computed: computed, showAll: showAll }; };
  ctx.computeBoard_ = function () { return { fresh: true }; };
  ctx.readSnapshot_ = function () { return null; };
  ctx.buildSnapshot_ = function () { return { snapshot: true }; };
  const fresh = ctx.buildBoardData_({ role: 'admin', isAdmin: true, email: 'a@yamibuy.com' }, { fresh: true });
  assert.strictEqual(ctx.assignCalls, 1, '管理员 fresh 刷新要补编号');
  assert.deepStrictEqual(fresh, { snapshot: true });
  const business = ctx.buildBoardData_({ role: 'biz', isAdmin: false, email: 'b@yamibuy.com' }, { fresh: true });
  assert.strictEqual(ctx.assignCalls, 1, '业务刷新不写表格补编号');
  assert.deepStrictEqual(business, { snapshot: true });
  ctx.buildBoardData_({ role: 'tech', isAdmin: false, email: 't@yamibuy.com' }, { fresh: true });
  assert.strictEqual(ctx.assignCalls, 2, '技术 fresh 刷新也要补编号');
  console.log('PASS 看板管理员/技术 fresh 刷新兜底补编号，业务只读不写');
}

testEditOnlyPriorityStillAssigns();
testAssignedNumberScansAdhoc();
testStatusEditStillArchives();
testStructureChangeOnlySelectedTypes();
testBoardRefreshFallback();
console.log('ALL PASS');
