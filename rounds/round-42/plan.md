# Round 42 计划：未填状态需求可编辑、风险清单统计状态不准确、时间轴按需求标签可点击

- 日期：2026-12-27
- 主人反馈（三项）：
  1. OP-41766 已把新增区的「需求方」表头行去掉；遇到这种未填状态的需求，要能在看板编辑和修改。
  2. OP-41766 没有数据状态，为什么不在「风险清单」中；数据状态不准确的都统计到「风险清单」tab 页中。
  3. 已归档的需求，在时间轴「按需求」里也要能点击。

## 1. 排查结论

1. **未填状态在状态看板不能拖出**：`renderKanban` 只在 `can(EDIT_STATUS) && col.kind` 时调用 `enableDrag`，「未填状态」列 `col.kind === ''` 没有创建 Sortable 实例，所以卡片拖不动；卡片点开详情本身可编辑（有编号时）。
2. **风险清单遗漏状态空/乱写**：`buildRisks_` 开头 `if (item.closed || ACTIVE_STATUS_KINDS.indexOf(item.statusKind) < 0) return;`，状态为空（`STATUS_KIND.NONE`）或无法识别（`STATUS_KIND.UNKNOWN`）的条目直接被跳过。
3. **时间轴按需求左侧标签无点击事件**：vis 的 click/doubleClick 只处理 `props.item`（条块/完成胶囊）；左侧 `groupTemplate` / `reqLabel` 没有绑定事件。未填状态需求在按需求视图只有空行、已归档需求完成点可能在窗口外，点左侧标题和空白行都没有反应。

## 2. 改动方案

1. **状态看板未填状态列可拖出**（`src/js_kanban.html`）：`enableDrag(zone, canDrop)` 支持 `group: { name: 'kanban', put: !!canDrop }`；「未填状态」列传 `canDrop=false`（只出不进，不能把状态拖成空），只在可接收列绑定 dragover 高亮。
2. **风险清单新增「状态未填或不准确」**（`src/Constants.js`、`src/ConstantsUi.js`、`src/BoardData.js`、`src/js_risk.html`、`src/Mail.js`、`src/Maintenance.js`）：
   - 新增 `RISK_KEYS.STATUS_INVALID` 与文案/明细（状态为空 / 无法识别：xxx）。
   - `buildRisks_(items, ctx, allOpItems)`：显示范围内条目命中状态空/无法识别时记风险；另外遍历全部 OP List 条目，把不在显示范围内但状态空/无法识别的也统计进该组，风险项附带精简条目快照 `risk.item` 供风险清单渲染；该组与本周负载一样不受筛选影响。
   - 风险清单渲染 `STATUS_INVALID` 组与详情，卡片优先从 `OB.itemsById` 取条目，取不到用 `risk.item`；debug 风险输出兼容快照。
3. **时间轴按需求标签可点击**（`src/js_timeline_items.html`、`src/css_main.html`）：`groupTemplate` 给需求父行和人员子行的左侧标签绑定 `bindGroupLabelClick_`：单击弹需求小卡片，双击关卡片并打开详情抽屉；标签内 OP 号链接不拦截；`.grp.is-clickable` 显示手型与悬停高亮。覆盖未填状态空行与已归档行。

## 3. 验收

- 状态看板「未填状态」列卡片可拖到状态列（旧值 `''` → 新状态），其他列卡片拖到「未填状态」列被拒绝。
- 风险清单「状态未填或不准确」组统计显示范围内 + 隐藏的、状态为空/无法识别的 OP List 需求；卡片显示明细并计入风险总数。
- 时间轴「按需求」左侧标签（含已归档需求）单击弹小卡片、双击打开详情；OP 号链接保持跳转。
- 静态 `checked 80 bad 0`、`include_` 44；Node VM 自检 `buildRisks_`；测试部署 @125 浏览器验证；截图逐张查看；不写测试/正式表格。
