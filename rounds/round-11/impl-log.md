# Round 11 实现记录（P0）

- 日期：2026-12-18
- 作者：William.He
- 改动文件：`src/css_main.html`、`src/css_brand.html`（`css_ux3.html` 只检查未改）

## 1. css_main.html Token 注入

- 在 `:root` 新增：
  - 品牌与主操作色：`--blue-strong`、`--blue-soft`、`--blue-border`（保留 `--brand/--brand-dark/--brand-tint/--brand-ink/--blue/--red/--danger`）。
  - 冷灰中性色阶：`--canvas/--surface/--surface-2/--surface-3/--weekend-bg/--border-subtle/--border/--border-strong/--text/--text-2/--text-3/--text-muted`。
  - 语义色：`--success-*/--warning-*/--danger-*/--info-*`（各含 text/bg/border）。
  - 流程状态色：`--st-1`~`--st-6`、`--st-closed`。
  - 圆角：`--radius-xs/sm/md/lg/full`；阴影：`--shadow-xs/sm/md/sticky`；层级：`--z-grid/bar/bar-label/today/sticky-col/sticky-head/dropdown/header/drawer/modal/toast`。
  - 字体与动效：`--font-sans`、`--t-fast/--t-mid/--ease`、`--focus-ring`。
  - 旧变量兼容映射：`--bg: var(--canvas)`、`--card: var(--surface)`、`--ink: var(--text)`、`--sub: var(--text-3)`、`--line: var(--border)`、`--soft: var(--surface-3)`、`--radius: var(--radius-md)`、`--shadow: var(--shadow-sm)`；保留 `--navy/--amber/--green/--grey/--brand*/--danger/--btn-*`。
- `html, body` 使用 `var(--canvas)` / `var(--text)` / `var(--font-sans)` 与 `font-variant-numeric: tabular-nums`。

## 2. 基础硬编码色值映射（css_main.html）

- 表面：`.topbar`、`.btn`、`.btn-header`、`.seg`、`.tabs`、`.filterbar`、筛选 select、`.toolbar input[type=date]`、`.legend.legend-pop`、`.kcol h3 .n`、`.kcol.is-empty h3 .n`、`.kcard`、`.modal-box`、`.bar-dashed`、`.vis-tooltip` 等的 `#fff` → `var(--surface)`。
- 文字/辅助：`.hdr-chip`、`.visitor small` 的 `#4b5a78/#eef2f9` → `var(--text-2)` / `var(--surface-3)`。
- 边框/背景：`.card` 边框 `#eceff5` → `var(--border)`；`.btn:hover`/`.btn-header:hover` → `var(--border-strong)` + `var(--surface-3)`；`.btn-primary:hover` → `var(--blue-strong)`；`.legend.legend-pop`、`.modal-box` 阴影 → `var(--shadow-md)`；`.topbar` 阴影 → `var(--shadow-sm)`；`.kcard` 阴影 → `var(--shadow-xs)`；`.kcard.closed`、`.plan-table td.person` → `var(--surface-2)`；`.kcol` 默认槽底/边框/色条 → `var(--surface-2)/var(--border-subtle)/var(--border-strong)`；kanban hover 边框/阴影 → `var(--border-strong)`/`var(--shadow-sm)`。
- 语义胶囊：`.tab .count.alert`、`.pill.unknown/risk`、`.risk-card h2 .n.alert`、`.toast.error` → `--danger-*`；`.pill.ok`、`.risk-all-clear`、`.empty-row` → `--success-*`；`.pill.temp/warn`、`.env-badge` → `--warning-*`；`.pill.cap` → `--info-*`。
- 其他：`.sk-block` 渐变改用 `--surface-3/--surface`；`.spinner` 边框 `#d5deef` → `var(--border)`；时间轴 `.vis-grid.vis-minor/major` → `var(--border-subtle)`/`var(--border-strong)`；`.vis-item.vis-selected` 焦点外圈 → `var(--blue-border)`；嵌套组行背景 → `var(--surface-2)`；`.bar-out` 背景/边框/阴影 → `var(--surface)`/`var(--border)`/`var(--shadow-xs)`。
- 保留未改（留给后续阶段，避免跨阶段改动）：时间轴条块状态色（由 JS 内联/`bar-*` 控制，P2）、`.bar-buffer` 斜纹、`.cur-week-band`、`.tab.on`/`.tab:hover` 品牌红（P1）、`.seg button.on` 深蓝、`.plan-table th.cur`（P3）、`.toast` 阴影等。

## 3. 五态交互基础（css_main.html 末尾新增）

- `.tnum, .num { font-variant-numeric: tabular-nums; }`。
- `:focus-visible { outline: none; box-shadow: var(--focus-ring); }`；`.item-card:focus-visible, .drawer:focus-visible { box-shadow: none; }` 保留原卡片/抽屉无焦点框行为。
- `.is-selected { background: var(--blue-soft); border-color: var(--blue-border); color: var(--blue); }`。
- `button:disabled, .btn:disabled, input:disabled, select:disabled, textarea:disabled, .is-disabled { opacity: .55; cursor: not-allowed; pointer-events: none; }`。
- `button.is-saving, .btn.is-saving` 锁定点击并显示 12px CSS 旋转圆环；`prefers-reduced-motion` 下关闭圆环动画。

## 4. css_brand.html

- `.kcard:hover, .team-cell:hover, .ld:hover` 的阴影 `0 3px 10px rgba(15, 23, 42, .1)` → `var(--shadow-sm)`。
- 键盘焦点规则由 `outline: 2px solid rgba(230, 0, 18, .35)` 改为 `outline: none; box-shadow: var(--focus-ring);`（统一蓝色焦点环）。
- 保留 `--logo-img` 与 `<style>` 包装标签。

## 5. 版本与验证

- 测试部署：`v56`，`AKfycbxedk4...@56`；从测试项目 `clasp pull --force` 回读比对，`css_main.html`、`css_brand.html`、`css_ux3.html` 与本地一致。
- 正式环境：**本轮未推**，等主人在测试环境核对后再决定。
- 包装/语法检查：三份 CSS 均 `<style>` 1 开 1 闭，花括号 261/261、29/29、48/48 平衡。

## 6. 补充修复（测试 v57→v58）：状态看板拖拽与提示

- **问题定位**：`6.已完成` 列大部分卡片来自 Closed OP（带「已归档」标签），旧逻辑 `onMove` 对 `item.closed` 直接返回 false 且无提示，看起来「拖不进去」；另一方面拖动经过目标列时没有高亮反馈，空列的 Sortable `onMove` 在窄条上不持续触发，首版高亮会停在中间列。
- `src/js_kanban.html`：
  - 新增 `KANBAN_DRAG` 状态与 `onZoneDragOver` 原生 `dragover` 监听，按实际指针所在列实时刷新 `is-drop-target`。
  - 新增 `canDragItem_`：未归档卡片按原权限可拖；已归档卡片仅 `EDIT_ARCHIVED + REOPEN_ARCHIVED`（管理员）可拖。
  - 新增目标列高亮 `setDropTarget_` / `resetDropTarget_` / `clearDropTarget_` / `clearDragState_`：源列加 `is-drag-source`，目标列加深底色 + 状态色双圈 + 顶部「松手改为 X」标签；空列竖条显示「松手」并把虚线框变实线；拖拽结束/取消清理全部状态。
  - 拖拽开始 `onCardDragStart`：无编号或非管理员拖已归档时立刻 toast，不再静默失败。
  - `onArchivedCardDropped_`：拖到 1–5 走 `reopenArchivedCard_`（确认后调用 `apiReopenArchived` 重新打开并写目标状态）；拖到 6/7/8 走 `saveArchivedStatusCard_`（乐观移列、保存中、调用 `apiUpdateArchivedStatus`，失败退回）；拖到 9.Hold 提示不支持并放回。
  - `renderKanban` 给每列写入 `dataset.label` / `dataset.kind`；`applyStatusColor_` 增加 `--col-active` 拖拽加强底色。
  - 提示文案 `ConstantsUi.js` 新增 `KANBAN_DROP_RELEASE`、`KANBAN_DROP_TARGET_PREFIX`；`ConstantsUiWrite.js` 新增 `DRAG_ARCHIVED_FORBIDDEN`、`DRAG_ARCHIVED_HOLD`、`REOPEN_CARD_CONFIRM_PREFIX/SUFFIX`；`KANBAN_HINT` 注明已归档卡片仅管理员可拖。
- `src/ArchivedWrite.js` + `ConstantsUx3.js`：新增 `apiUpdateArchivedStatus(number, targetStatus, expected)`（仅 `EDIT_ARCHIVED` 管理员），只允许改成 6.已完成 / 7.已取消 / 8.已合并，带旧状态冲突检查，只改 Closed OP 的 Status 并写日志 `ARCHIVED_LOG.STATUS_REASON`。
- `src/css_main.html`：新增 `.kcol.is-drag-source` 淡化、`.kcol.is-drop-target` 整列高亮/双圈/顶部标签、`.kcol.is-empty.is-drop-target` 实线框与「松手」加强。
- `src/css_dialogs.html`：`.kcard.drag-ghost` 改为 `--blue-soft` 底 + `--blue-border` 边 + `--shadow-md` + 轻旋转。

## 7. 版本

- 测试部署：`v56`（P0）→ `v57`（拖拽基础）→ `v58`（空列实时高亮修复），当前测试部署 **@58**。
- 正式环境：2026-12-18 推送 **v7 / @7**（差异仅本轮 8 个文件，回读哈希一致；页面只读验证通过，未写正式表）。
