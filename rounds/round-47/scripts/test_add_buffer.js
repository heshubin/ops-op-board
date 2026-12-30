/*
 * Round 47 静态单测：时间轴「+缓冲」手柄。
 * 运行：node rounds\round-47\scripts\test_add_buffer.js
 */
const fs = require('fs');
const path = require('path');
const root = path.join(__dirname, '..', '..', '..');
const read = (name) => fs.readFileSync(path.join(root, 'src', name), 'utf8');
let failed = 0;
const ok = (name, cond) => {
  console.log((cond ? 'PASS ' : 'FAIL ') + name);
  if (!cond) failed++;
};

const items = read('js_timeline_items.html');
const timeline = read('js_timeline.html');
const schedule = read('js_schedule_edit.html');
const css = read('css_main.html');
const constants = read('ConstantsUiWrite.js');

ok('新增 +缓冲 文案常量', /BUFFER_ADD_LABEL: '\+缓冲'/.test(constants) && /BUFFER_ADD_DONE/.test(constants));
ok('新增 BUFFER_ADD 角色与 id 前缀', /BUFFER_ADD: 'buffer-add'/.test(items) && /BUFFER_ADD: 'bufadd:'/.test(items));
ok('工作条结束次日生成一天宽虚线手柄', /function bufferAddVisItem/.test(items) && /start: day, end: addDays\(day, 1\)/.test(items));
ok('按人和按需求两种视图都加入手柄', (items.match(/bufferAddVisItem\(/g) || []).length >= 4);
ok('缓冲刷新时同步手柄显隐', /item\.buffer \? item\.buffer\.lane : \(workEndSegment\(item\) \|\| \{\}\)\.lane/.test(items));
ok('手柄可横拖且悬停选中按 EDIT_ETA 放行', /BUFFER_ADD\) \{[\s\S]*?vis\.editable = canAddBufferFor\(item\)/.test(timeline) && /etaRole = hovered\.role === TL_ROLE\.BUFFER \|\| hovered\.role === TL_ROLE\.BUFFER_ADD/.test(timeline));
ok('拖动入口路由到 onAddBufferMove', /TL_ROLE\.BUFFER_ADD\) \{\s*onAddBufferMove\(vis, callback\)/.test(schedule));
ok('加缓冲一次保存同时写明细与 ETA', /apiSaveDrawer', item\.number, schedule, \[change\]/.test(schedule));
ok('失败时恢复默认条/明细/发布日快照', /restoreAddBufferSnapshot\(item, before\)/.test(schedule));
ok('手柄样式为虚线小框且隐藏左右改宽手柄', /\.vis-item\.buf-add \{/.test(css) && /\.vis-item\.buf-add \.vis-drag-left, \.vis-timeline \.vis-item\.buf-add \.vis-drag-right \{ display: none; \}/.test(css));

process.exit(failed ? 1 : 0);
