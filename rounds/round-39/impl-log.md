# Round 39 实现记录（欢迎问候光云）

- 日期：2026-12-22；测试部署 @121（v120 为同需求初版，随后把锚点从 0.46 调至 0.62 并避开筛选控件）；正式未推仍 v9 @9。
- 改动文件：`src/js_mascot_welcome.html`（458 → 551 行）、`src/css_mascot_3d.html`（+约 12 行）。仅展示层，不改布局与主功能。
- **`js_mascot_welcome.html`**：
  - 新增常量 `WELCOME_GREET_TIME = { inStart:1460, inDur:520, outStart:2400, outDur:540, trailAt:0.62, driftX:16, riseY:-7, blurIn:6, blurOut:5 }`、`WELCOME_WISPS`（3 个光点 dx/dy/sc）；
  - `mascotWelcomeDom_`：气泡内追加 3 个 `<i class="greet-wisp">` 并返回 `wisps`；
  - 新增 `mascotWelcomeSafeRight_(geo)`：收集 `#tabs .tab / #tabs button / #filterbar label/select/input/button` 在顶部带内可见控件的最大 `right`；
  - `mascotWelcomeLayout_`：气泡锚点取右飞曲线 `trailAt=0.62` 的 `mascotCubic_` 点；`left = max(anchor.x - bw/2, safeRight+16)`，超出右边界夹回视口；`top = max(barBottom+4, min(anchor.y+8, bandH-bh-8))`；初始化 opacity/filter/wisps；
  - 新增 `welcomeSmooth_` 与 `mascotWelcomeBubble_(t, dom)`：入场用 `mascotEaseOutBack_`，漂移/消散用 smoothstep；写气泡 `opacity / translate3d / rotate / scale / blur` 与 3 个光点的 `opacity / translate3d / scale`；
  - `mascotWelcomeFrame_` 原气泡代码改为调用 `mascotWelcomeBubble_(t, dom)`；
  - 顶部注释同步 Round 39 说明。
- **`css_mascot_3d.html`**：
  - `.top-greeting` 改为圆角 16px、`rgba(255,255,255,.8)`、`transform-origin:50% 70%`、`will-change: transform, opacity, filter`；
  - 删除 `::after` 尖角；新增 `::before` 柔光光晕（`left/right:-26px; top:-18px; bottom:-16px; radial-gradient + blur(5px); z-index:-1`）；
  - 新增 `.greet-wisp` 及 3 个位置（22% / 50% / 76% 底部，暖色径向渐变光点）。
- 静态检查 `checked 80 bad 0`、`index include count: 44`；线上克隆对比仅 `css_mascot_3d.html`、`js_mascot_welcome.html` 2 文件差异；`clasp push --force` → v120（初版）→ 调整后 v121 → 测试部署 `-V 121`。
- 走查脚本与截图：`C:\Users\Willi\rounds\round-39\freeze_r39.js` / `freeze_r39b.js` / `montage.py`、`shots/r39c-T*.png`、`shots/r39-montage.png`、`shots/r39d-1038.png`。
