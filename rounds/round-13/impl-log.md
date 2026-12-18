# Round 13 实现记录（P1 筛选条紧凑化 + P2 时间轴与状态看板）

- 日期：2026-12-19
- 测试部署：v61/v62（筛选条首版）→ v63/v64（P2 + 1024 微调）→ **v65**（日期高亮空数据保护，最终）
- 正式环境：未推，仍 v7 / @7

## 1. P1 筛选条紧凑化（`src/css_main.html`）

- `.filterbar`：去掉 `margin: 12px 24px 0`、`padding: 7px 12px`、圆角、阴影、四边框；改为 `margin: 0; padding: 4px 24px; background: var(--surface); border-bottom: 1px solid var(--line)`，贴住 `.tabs` 成为整宽紧凑白条；总高约 39px（与旧版持平）。
- `.filterbar label`：`height: 30px; padding: 0 4px; gap: 5px`，去掉透明占位边框；`.is-active` 用 `background: var(--blue-soft); color: var(--blue); box-shadow: inset 0 0 0 1px var(--blue-border)`，切换零尺寸变化、不抖动；select 保持 30px 高。
- `.filterbar` gap `8px 14px` → `6px 10px`，标签横向内边距收紧，避免 1024 宽折行。
- 最大化模式 `body.tl-max #view-timeline > .filterbar` 同步去掉多余 margin/box-shadow 重置。
- `main` 上内边距 10px → 8px，配合略微收回纵向空间。

## 2. P2 时间轴

- `src/css_main.html`：
  - `.seg` 改浅灰槽底 + 2px padding + 白底浮起选中块（`.on` 主操作蓝 + `--shadow-xs`），替换深色块。
  - `.vis-panel.vis-left` 加 `background: var(--surface-2); box-shadow: var(--shadow-sticky); z-index: 3`；`.vis-labelset .vis-label` 背景同步 `--surface-2`。
  - 日期表头 `.cur-week-band { display: none; }`；`.vis-time-axis .vis-text b` 改为 16px 红圆点白字。
  - 今天线 `opacity: .55`。
  - 条块 `.vis-item.vis-range`：`border-width: 1px; z-index: var(--z-bar); border-radius: var(--radius-sm)`；`.bar-grey` 加左 3px 灰边；`.it .sub` 11px `--text-3`；`.it .edge` 改白底细边框小圆角柔和角标（16px）。
  - 已归档完成点胶囊：`.vis-item.vis-point.mk-done .vis-item-content .it` 24px 高、`max-width: 360px`、浅灰白底胶囊、单行省略。
  - 待排期 `.pending-card` 顶部细分隔/小标题计数胶囊/卡片网格 300px 收紧。
- `src/js_timeline_items.html`：
  - 新增 `barTint_(hex, ratio)`：状态色按比例混白得到不透明浅底。
  - `barCss` 改为 `border:1px solid/dashed <color>; border-left:3px solid <color>; background-color:<不透明浅底（实线 16% / 虚线 8%）>`。
  - 边界截断标识改用新常量 `T.EDGE_LEFT_SOFT='‹'` / `T.EDGE_RIGHT_SOFT='›'`。
- `src/js_timeline.html`、`src/js_header_mark.html`、`src/js_admin_calendar.html`：
  - 日期表头加粗条件由 `inCurrentWeek(d)` 改为 `OB.data && dateToIso(d) === OB.data.today`（仅当天红圆点，不再整周标红；带空数据保护）。
- `src/ConstantsUi.js`：新增 `EDGE_LEFT_SOFT`、`EDGE_RIGHT_SOFT` 文案常量。

## 3. P2 状态看板与周卡片

- `src/css_admin.html`：
  - 泳道负载：`.grp .lane-load` 改 `flex-wrap: nowrap; width: 100%;`；`.ld` 改 `flex: 1 1 0; min-width: 0;`、文字 8/10px；空载 `ld-empty` 用 `--surface-3` + `--text-muted`；`.lane-load.is-dense .ld` 8px 高色条并隐藏文字/角标；Hover 焦点改 `--blue-border`。
  - 周卡片：`.team-cell` 白底 `--radius-md` + `--shadow-xs`；`.cur` 改 1.5px `--blue` 描边（去粉红底）；新增 `.this-week` 蓝胶囊、`.team-meter` 4px 进度条（超载 `--red`）、`.is-muted` 弱化 0 天临时投入。
- `src/js_admin_load.html`：
  - 泳道负载容器按 `weeks.length > 5` 添加 `is-dense`。
  - 周卡片「本周」胶囊 class `pill adhoc` → `pill this-week`；固定产能行下插入 `.team-meter` 进度条（宽度 `clamp(0,100)`，超载 `is-over`）；临时投入为 0 时 `b.is-muted`。
  - 注：`AD.LOAD_OVER_PCT` 已存在于 `ConstantsUiAdmin.js`，直接复用。
- `src/css_main.html`：
  - `#kanban-hint` 紧凑（12px `--text-3`，margin `0 0 8px`）。
  - `.pill.adhoc` 改柔和红底胶囊（`--danger-bg`/`--danger-text`/`--danger-border`），不再高饱和实心红。
  - 卡片 `.kcard` 去 `border-left:4px`、改 1px `--border` + `--radius-md` + 10px 12px 内边距；`.kcol .kcard .t` 两行截断；新增 `.khead` / `.khead-l` / `.khead-r` / `.tags .pill.days`（`margin-left:auto` 浅灰胶囊）。
  - 看板列 `.kcol`：`--surface-2` 槽底 + 1px `--border` + 顶部 3px `--col-color` + `--radius-md`；列头无彩色底边；计数胶囊用 `--surface-3`。
  - 空列 `.kcol.is-empty`：浅底 + 1px 虚线 `--border-strong` + 顶部 3px 状态色条；内部虚线拖拽区保留；Rail 宽 58px → 54px；竖排 `text-orientation: mixed`；新增 `.is-expanded` 展开态（列头横排、边框实线），不随 Hover 自动改变宽度。
- `src/js_kanban.html`：
  - 列宽常量新增 `KANBAN_COL_EMPTY_WIDE = 'minmax(200px, 1fr)'` 与 `KANBAN_RAIL_OPEN` 会话态；空列宽度按展开态在 54px / 200px+ 间切换；空列列头 `head.onclick` 手动切换展开/收起。
  - 去掉列头 `borderBottomColor` / 首子节点颜色内联赋值，交由 CSS 统一。
  - `itemCard`：去掉 `card.style.borderLeftColor`；顶行改 `.khead`（左 Adhoc + OP 号，右 Priority + 已归档 `pill muted`）；日期只渲染非空项；人天挂 `.pill.days` 右下角浅灰胶囊（无 manDays 不显示）；保留原有点击打开信息栏、保存中标签、风险与缺项标签逻辑。

## 4. 验证与发布记录

- 静态检查：`node check-ops-p1.js` → `checked 70 bad 0`、`index include count: 32`（CSS 标签/花括号平衡检查通过）。
- 测试项目：`clasp push` → `version v65` → 固定测试部署更新到 @65；拉取回读 77 个文件与本地 SHA256 **changed: 0**。
- 正式环境：本轮未推（仍 v7 / @7）。
- 浏览器实测：本轮 Playwright MCP 工具在会话中不可用，`browser_use` 子代理打开测试地址被重定向到 Google 登录页无登录态，**未能完成真实浏览器截图走查**；已通过代码/选择器/常量引用与语法静态核对确认无未定义引用，待主人在已登录浏览器核对测试 @65 视觉与交互。之前的 P1（@60）已实测通过，本轮 P1 紧凑化仅改 `.filterbar` CSS，不涉 JS/权限/数据。
