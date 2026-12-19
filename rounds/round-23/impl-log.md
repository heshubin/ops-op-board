# Round 23 实现记录（4 项交互优化）

- 日期：2026-12-20
- 测试部署：@78 → **@82**（@79 首版；@80 加条块重绘监听；@81 修复 rAF 未调 updateEdges；@82 图例/说明文案校正）
- 正式环境：未推，仍 v7 / @7
- Gemini：网页版会话 `f4c7b285f8b8cf1e`，模式 Carbon（代码和复杂工作）+ 思考等级 高（超级详尽）；完整答复存 `gemini-answer.txt`。

## 改动清单

### 1. 短条块点击浮窗后描述消失
- 根因：vis-timeline 选中条块时整块替换 `.vis-item-content > .it` 节点，不触发 changed；`updateEdges()` 加的 `text-off / out-right / show-out` 和盒子 `out-label` 全部丢失。
- `src/js_timeline.html`
  - 新增 `scheduleUpdateEdges()`：rAF 合并重算，执行 `pinPointLabels()`（若存在）+ `updateEdges()`。
  - `selectDraggableOnHover` 的 setSelection 后、`restoreHoverSelection` 的 setSelection 后调用 `scheduleUpdateEdges()`。
- `src/js_card.html`：`openItemCard`、`closeItemCard` 末尾调用 `scheduleUpdateEdges()`。
- `src/js_dialogs.html`：`showDrawerFor`、`closeDrawer` 末尾调用 `scheduleUpdateEdges()`。
- `src/js_schedule_edit.html`：5 处拖动被拒/取消的 `callback(null)` 后补 `scheduleUpdateEdges()`。
- 新增 `src/js_item_refresh.html`（index 引入，在 js_main 前）：只用 MutationObserver 监听 `#timeline` 子树 childList，且仅当 `mutation.target.closest('.vis-item')` 时触发 `scheduleUpdateEdges()`；解决 rAF/事件时序晚于 vis 重绘的问题。
- 实测 @82：点短条块后卡片打开时 `.it` 仍为 `it role-seg text-off out-right show-out`，`.bar-out` visible 宽 170；关闭卡片后仍 visible。

### 2. 铃铛角标
- `src/ConstantsUiAdmin.js`：新增 `BELL_BADGE_SINGLE_MAX=9 / BELL_BADGE_MAX=99 / BELL_BADGE_OVERFLOW_TEXT='99+' / BELL_BADGE_ARIA_*`。
- `src/css_admin.html`：`.hdr-bell .badge` 改 `inline-flex` 居中、`min-width:16px; height:16px; border:0; border-radius:999px; line-height:1; tabular-nums; box-shadow:0 0 0 2px var(--surface)`（2px 外扩白环，避免 border-box 吃掉高度）；`.is-double` 20px 胶囊、`.is-overflow` 24px 胶囊并 10px 字号。
- `src/js_admin_panels.html`：新增 `formatBellBadge()`（≤0 不显示；1–9 `is-single`；10–99 `is-double`；≥100 显示 `99+` 用 `is-overflow`）；`renderBell()` 写 badge + `aria-label/title = 待处理提醒 N 条`（真实数量）；铃铛面板改为按铃铛实际 bottom + 6px 定位。

### 3. 顶部三层吸顶
- `src/css_main.html`：新增 token `--z-sticky-filter:38 / --z-sticky-tabs:39 / --sticky-tabs-top / --sticky-filter-top / --sticky-total-h`；`html { scroll-padding-top }`；`.topbar` sticky top 0；`.tabs` sticky top 52；`.filterbar` sticky top 96 + 滚动态毛玻璃/底边阴影；`body.is-page-scrolled:not(.tl-max) .topbar` 去阴影只留细线；`@media (max-width:1180px), (max-height:680px)` topbar 退回 relative（随页面滚走，tabs/filter 接手吸顶）；`body.tl-max #view-timeline > .filterbar` 强制 static/透明/无阴影，最大化不出现空白吸顶条。
- 新增 `src/js_sticky.html`（index 引入）：`syncStickyMetrics()` 实测 topbar/tabs/filterbar 高度写 CSS 变量并处理最大化 scroll-padding=0；`updateStickyScrollState()` 按阈值 6/2px 切换 `body.is-page-scrolled`，topbar 滚出视口时收起页头菜单和铃铛面板，页面滚动超过 24px 收起脱离锚点的日历/帮助弹层；`rememberTabScroll/restoreTabScroll` 切页签记住/恢复滚动位置；`initStickyHeader()` 绑定 scroll/resize/ResizeObserver。
- `src/js_main.html`：`switchTab()` 切换前记滚动、渲染后恢复目标页签滚动；`startBoard()` 末尾调用 `initStickyHeader()`。
- `src/js_maximize.html`：`afterMaximizeChanged()` 开头调用 `syncStickyMetrics()` + `updateStickyScrollState()`。
- `src/js_help.html`、`src/js_header_mark.html`：帮助/日历浮层打开时 `markPopoverOpenScroll()`。
- 实测 @82：滚动 320px 后 topbar/tabs/filterbar 停在 0/52/96，body `is-page-scrolled`，filter 有阴影；最大化时 topbar display:none、filter 在 #view-timeline 内且 `position: static`、`scroll-padding-top` 0，退出后恢复 sticky、--sticky-total-h=135；风险清单页滚动同样吸顶并恢复切回时间轴原滚动 320。

### 4. 图例 / 使用说明
- 新增 `src/js_legend.html`（index 引入；原 `js_timeline.html` 里的 `renderLegend` / `legendButton` 删除）：图例改 4 组（排期条状态 / 风险与节点 / 产能与负载 / 周期与日历），带 `.pop-head` 标题栏 + 关闭按钮；微缩条块绑定 `--st-1..--st-6`、虚线/实线/灰/缓冲、开发逾期红框、确认逾期橙框、◆/⚑、今天、Adhoc、负载四色、⚠、泳道黄红底；第 4 组含 `#tl-legend-cal-slot` 供日历例外追加；`closeLegend()` 同步 `aria-expanded`；`legendButton()` 打开时 `closeFloatingPops()` + 收起页头菜单/铃铛面板，并设置 `aria-haspopup/expanded`；`positionLegendPopup()` 贴按钮下方。
- `src/js_admin_viewfix.html`：日历例外追加到 `#tl-legend-cal-slot`。
- `src/js_header_mark.html`：`closeFloatingPops()` 同时关图例，并重置帮助图标 `aria-expanded`；点外面收起帮助时也重置 `aria-expanded`。
- `src/js_help.html` + `src/ConstantsUiUx3.js`：HELP_TITLE 改「时间轴使用说明」；HELP_LINES 替换为 `HELP_GROUPS` 4 组（浏览与视图 / 条块与排期 / 产能与负载 / 日历标记（管理员）），补「季度」「最大化/Esc」「周卡片按钮收起/展开」「单击负载块看构成与 ⚠ 被挤后需求」「本次打开保留缩放滚动」，修正 → 实际只支持 Ctrl + 滚轮（不写 ⌘）；弹层改标题栏 + 关闭按钮 + 分组小标题 + 列表，位置做上下/左右视口夹取，打开时收起图例/页头菜单/铃铛面板，打开时记 `markPopoverOpenScroll()`。
- `src/css_main.html`、`src/css_ux3.html`：图例/帮助弹层样式（宽度 680/440、最大高度、内部滚动、吸顶标题栏、关闭按钮、分组、微缩色块、负载四色、泳道底色、日历槽位等）。
- @82 校正文案：终态改为 `终态 / 已归档：6 已完成 · 7 已取消 · 8 已合并 · Closed OP`（9 Hold 按 §3.1 不上看板，不再列入）。
