// Round 42 静态自检：在 Node VM 里加载 Constants.js + BoardData.js，验证 buildRisks_ 的状态不准确分组。
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const srcDir = path.join(__dirname, '..', '..', '..', 'src');
const ctx = { console: console, Object: Object, Array: Array, Math: Math, String: String,
  PropertiesService: { getScriptProperties: function () { return { getProperty: function () { return null; } }; } } };
vm.createContext(ctx);
vm.runInContext(fs.readFileSync(path.join(srcDir, 'Constants.js'), 'utf8'), ctx);
vm.runInContext(fs.readFileSync(path.join(srcDir, 'BoardData.js'), 'utf8'), ctx);
ctx.collectItemRisks_ = function () { return []; };

const consts = vm.runInContext('({ SK: STATUS_KIND, RK: RISK_KEYS })', ctx);
const SK = consts.SK;
const RK = consts.RK;
const items = [
  { id: 'opList:1', number: '99', name: '空白状态', status: '', statusKind: SK.NONE, closed: false, risks: [] },
  { id: 'opList:2', number: '100', name: '乱写状态', status: '进行中', statusKind: SK.UNKNOWN, closed: false, risks: [] },
  { id: 'opList:3', number: '101', name: '正常状态', status: '4.开发中', statusKind: SK.DEVELOPING, closed: false, risks: [] }
];
const hidden = { id: 'opList:4', number: '102', name: '未显示空白状态', status: '', statusKind: SK.NONE,
  closed: false, risks: [], owner: 'A', techOwner: 'B', opNumbers: ['OP-1'], opLinks: [], effectiveEta: '', priority: 1, priorityText: '1' };
const risks = vm.runInContext('buildRisks_', ctx)(items, {}, items.concat([hidden]));
const group = risks[RK.STATUS_INVALID];
const result = {
  count: group.length,
  displayedRisks: items.map(function (it) { return it.risks; }),
  hiddenHasSnapshot: !!(group[2] && group[2].item && group[2].item.number === '102'),
  hiddenRiskValue: group.map(function (r) { return { itemId: r.itemId, empty: r.empty, value: r.value, hasItem: !!r.item }; })
};
console.log(JSON.stringify(result));
const ok = group.length === 3 && items[0].risks.indexOf(RK.STATUS_INVALID) >= 0 &&
  items[1].risks.indexOf(RK.STATUS_INVALID) >= 0 && items[2].risks.length === 0 &&
  result.hiddenHasSnapshot;
if (!ok) {
  process.exit(1);
}
