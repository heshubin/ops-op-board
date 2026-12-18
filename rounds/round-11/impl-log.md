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
