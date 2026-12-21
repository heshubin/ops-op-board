# Round 36 实现记录（点击动作组按需加载）

- 日期：2026-12-21；测试部署 @117（单一版本，正式未推仍 v9 @9）
- **`rounds/round-36/scripts/gen_mascot_assets_r36.py`**（替代 Round 35 统一内联生成）：
  - 读入原素材（Round 31/34 工作目录资产 + `rounds/round-35/scripts/actb/c/d-strip.png`），输出两份：
  - `src/css_mascots.html`：仅 `--mascot-hero / hero-blink / dami / fly / flag / wave / run / turn / dami-run`，**187KB**（原 364KB，−177KB ≈ −49%）；
  - `src/MascotActAssets.js`：`const MASCOT_ACT_ASSETS_CSS = "--mascot-jump: url(...);--mascot-act-b:...;--mascot-act-c:...;--mascot-act-d:...;"`（JSON.stringify 安全转义，单行 base64，文件 177KB；原始 WebP 38/30/32/30KB）。
- **`src/WebApp.js`**：新增 `apiGetMascotActs()`（放在 `apiBoardVersion` 与 `apiSaveBaseline` 之间）：`runApi_('apiGetMascotActs', visitor => { requireViewer_(visitor); return MASCOT_ACT_ASSETS_CSS; }, () => resolveSnapshotVisitor_())`；只读脚本常量、不打开表格；任何能看看板的访问者可用（与 apiBoardVersion 一致）。
- **`src/js_mascot_act.html`**（378 行）：
  - `MASCOT_ACT` 状态增加 `loaded / loading / pending / pendingAt / attempts`；新增 `MASCOT_ACT_STORE_KEY = 'ob.mascot.acts.v1'`；
  - `mascotActInject_(css)`：校验含 `--mascot-jump` 开头与 `--mascot-act-d` → 创建 `<style id="mascot-act-style">:root{...}</style>` 进 head → `loaded=true`；若 `pending` 且距点击 < 6s，立即 `mascotPlayAct_()` 补播；
  - `mascotActFromCache_()`：`sessionStorage.getItem` → 注入；
  - `mascotActLoad_()`：已加载/加载中/减弱动效/无 `callServer` 直接返回；先试缓存；否则 `callServer('apiGetMascotActs')`，成功注入 + 写缓存（try/catch 配额/隐私模式），失败或校验失败最多重试 2 次（4s/5s 后）；
  - `mascotActSchedulePrefetch_()`：已加载/减弱动效/缓存命中直接返回；否则延迟 1200ms 后 `requestIdleCallback(..., { timeout: 2000 })` 触发加载；
  - `mascotPlayAct_()` 开头：`!MASCOT_ACT.loaded` → 置 `pending`、记时间、`mascotActLoad_()`、`mascotPlayWave_()` 过渡；
  - 脚本末尾按 `document.readyState` 绑定 `mascotActSchedulePrefetch_()`。
- 其余文件（`css_mascot_3d.html`、`js_mascot_stage.html`、`js_mascot_welcome.html`、`index.html`）本轮未改；静态检查 `checked 79 bad 0`、`index include count: 43`。
- 发布：线上克隆对比仅 4 个文件差异（`css_mascots.html`、`js_mascot_act.html`、`WebApp.js`、新增 `MascotActAssets.js`）→ `clasp push` → v117 → 测试部署 `-V 117`。
