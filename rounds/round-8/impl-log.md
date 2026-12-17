# Round 8 实现记录

- 日期：2026-12-17
- 作者：William.He
- 需求来源：主人正式上线后的 5 项整改反馈 + 第 6 项 UI 升级方案（只方案）
- 涉及文件：`src/BoardData.js`、`src/ConstantsWrite.js`、`src/WriteSupport.js`、`src/ConstantsUi.js`、`src/ConstantsUiWrite.js`、`src/Load.js`、`src/js_dialogs.html`、`src/js_drawer_save.html`、`src/js_kanban.html`、`src/js_risk.html`、`src/js_timeline.html`、`src/js_admin_load.html`、`src/js_quiet.html`、`src/css_main.html`、`src/css_admin.html`

## 1. 风险清单（`js_risk.html`、`css_main.html`）

- `renderRisk` 只把有风险项的分组渲染成卡片；无风险组标题收进顶部 `.risk-summary` 绿色 pill（标题 + `0`）。
- 所有风险组为空且没有数据问题时渲染 `.risk-all-clear`「当前没有需要处理的风险」。
- `OVERLOAD` 组仍使用未过滤的 `OB.data.risks.OVERLOAD`（按人列，不按需求过滤），其余组按当前筛选后的 `visibleIds` 过滤，保持原语义。
- 数据问题仍单独成卡；无数据问题时把「数据问题」标题放进顶部零风险 pill。
- 卡片网格列宽从 `minmax(520px, 1fr)` 提高到 `minmax(680px, 1fr)`；名称列 `min-width: 180px`、说明列 `min-width: 165px`，避免表格被挤成竖排。
- CSS 新增 `.risk-summary`、`.risk-summary-label`、`.risk-all-clear`。

## 2. 状态看板（`js_kanban.html`、`css_main.html`、`ConstantsUi.js`）

- `renderKanban` 为每列生成网格宽度：有卡片 `minmax(240px, 1fr)`，空列固定 `54px`。
- 空列加 `is-empty` 类，标题与计数竖排显示（`writing-mode: vertical-rl; text-orientation: upright`），仍保留 `.klist` 作为 Sortable 拖拽目标；空列 `title` 增加「拖到这里可以改状态」提示。
- 列背景、卡片 hover 轻阴影/上浮、`prefers-reduced-motion` 处理。
- 实测：1440 宽空列 54px、有卡片列 257px；1024 宽空列 54px、有卡片列 240px；无卡片列仍可拖入。

## 3. 时间轴可改人天

- `ConstantsWrite.js`：
  - 新增 `ACTIONS.EDIT_MAN_DAYS`，加入 `TECH_ACTIONS`（管理员/技术可用，业务不可用）；
  - `WRITE_KIND.NUMBER`；
  - `WRITABLE_FIELDS.MAN_DAYS`（字段 `FIELD.MAN_DAYS`，action `EDIT_MAN_DAYS`，kind `NUMBER`）。
- `WriteSupport.js`：
  - `normalizeNumberText_`：去空白后 `Number`，按 `DAYS_DECIMAL_FACTOR` 四舍五入到 1 位小数转字符串；非数字原样返回；
  - `normalizeOldValue_` / `currentFieldValue_` 对 NUMBER 返回归一化后的值，用于冲突比较；
  - `parseNewValue_` 对 NUMBER 使用 `parseBoundedNumber_`（上限 `MAX_MAN_DAYS`，> 0，非法值抛「人天必须是大于 0 的数字」），返回 1 位小数的字符串；
  - `writeFieldValue_` 对 NUMBER 以数字写入单元格，返回 `newText` 为规范化后的文本。
- `ConstantsUiWrite.js`：新增 `MAN_DAYS_LOCKED`、`MAN_DAYS_HINT`、`MAN_DAYS_MIN 0.1`、`MAN_DAYS_MAX 1000`、`MAN_DAYS_STEP 0.1`。
- `js_dialogs.html`：
  - `drawerFieldValue` 增加人天；
  - `drawerFields` 在状态后增加人天数字字段，可编辑条件 `editable && can(EDIT_MAN_DAYS) && !item.hasDetails`；有排期明细时提示「人天由排期明细维护，请在下面的排期明细里改」；
  - `fieldInput` 支持 `type: 'number'`，设置 input type / min / max / step。
- `js_drawer_save.html`：
  - `applyDrawerResult` 的排期同步字段增加 `MAN_DAYS`（保存明细后同步刷新输入框）；
  - `applyFieldToItem` 把保存后的值写回 `item.manDays`。
- 实测（测试副本新建 `[TEST]` 行 6653）：修改 2 → 3.5 保存成功，OP List 对应单元格变为 `3.5`；修改为 `0` 被服务端拦截，toast「人天必须是大于 0 的数字」，表格值保持 3.5。

## 4. 负载明细「本周构成」OP 号与跳转

- `Load.js`：
  - `loadParts_` 返回项增加 `opNumbers`、`opLinks`；
  - `squeezedItems_` push 项增加 `opNumbers`、`opLinks`。
- `js_admin_load.html`：
  - 新增 `loadPartOpNode(part)`：有 `opNumbers` 时显示 OP 号并生成 `target="_blank" rel="noopener"` 的链接（`opLinks` 按索引，只有一个链接时兜底第一个）；没有 OP 号时退回灰色内部编号；
  - `openLoadDetail` 的构成列表与 `squeezeBox` 改用该节点；
  - 超载风险卡片里的被挤需求文本优先显示 OP 号。
- `css_admin.html`：`.load-list .op-link` 品牌色、加粗、无下划线，hover 下划线。
- 实测：Perry Wang 12/15 周负载 140% 的弹窗中，本周构成显示 `OP-41340 / OP-41622 / OP-41571`，链接指向 `openproject.yamibuy.net` 对应 work package，`target=_blank rel=noopener`。

## 5. 时间轴底部「待排期」梳理

- `BoardData.js`：
  - 新增 `isPendingItem_(item)`：未归档、状态类别属于 `CONFIRMED_STATUS_KINDS`（3/4/5），并且满足「3.待开发且没有有效 ETA」或「`segments` 为空」；
  - `buildBoardBase_` 返回 `pending = board.opItems.filter(isPendingItem_).sort(compareItems_)`（包含被显示规则隐藏的需求）；
  - `personalizeBoard_` 对 `pending` 同样计算 `canEditConfirmDue`（拷贝，不修改 base）；
  - `buildBoardData_`：旧快照缺少 `pending` 字段时自动重建一次，避免上线后待排期为空（该修复在 v50 加入）。
- `ConstantsUi.js`：更新 `PENDING_HINT`，新增 `PENDING_TODO_NO_ETA: '3.待开发 · 缺 ETA'`、`PENDING_NO_DATES: '缺排期日期'`。
- `js_timeline.html`：`renderPending` 用 `OB.data.pending`（旧快照兜底 `items.filter(!segments.length)`），按当前筛选 `itemPasses` 过滤，分两组渲染（`3.待开发 · 缺 ETA` 与 `缺排期日期`），标题显示总数，卡片复用 `itemCard`。
- `js_quiet.html`：`applyBoardData` 在构建 `OB.itemsById` 后把 `data.pending` 中不在 `items` 的条目补入，确保待排期隐藏项可点击打开抽屉。
- `js_drawer_save.html`：修复 `patchDrawer` 只在 `OB.data.items` 找条目导致「只在 pending 里的需求抽屉后台刷新后被关闭」的问题，增加 `OB.data.pending` 兜底查找（v51）。
- CSS：`.pending-group`、`.pending-group h3`、`.pending-list`。
- 实测：测试环境 pending 14 项，分组为「3.待开发 · 缺 ETA 11 项」「缺排期日期 3 项」，670 在 pending 且可点击打开抽屉；正式环境 pending 11 项，全部为「3.待开发 · 缺 ETA」，670 在列。

## 6. UI 风格升级方案

只输出方案文件 `rounds/round-8/ui-refresh-proposal.md`，未改代码。

## 7. 版本与环境

- 测试：`v49`（首版）→ `v50`（旧快照自动重建）→ `v51`（待排期抽屉后台刷新不关闭）；测试部署「Ops Board 测试」更新到 **@51**。
- 正式：`v4`（包含 v49–v51 全部改动）；正式部署「Ops Board 正式」更新到 **@4**（只推代码，未改正式表/正式辅助表格业务数据）。
- 本地语法检查：`src/` 全部 `.js` 与 `.html` 内 `<script>` 编译通过（`bad=0`）。
