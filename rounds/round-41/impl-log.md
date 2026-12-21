# Round 41 实现记录

## 1. 校准计算

脚本：`rounds/round-41/scripts/analyze_assets.py`（提取 css/act 素材并算 alpha bbox）、`analyze_frames.py`（逐帧透明边界）、`calc_calibration.py`（按目标 H*=40px、B*=43.4px 求缩放/位移）。素材与 44px 舞台中心 y=22 对齐。

## 2. CSS（`src/css_mascot_3d.html`）

- `.hdr-idle .mascot-art, .mascot-blink, .mascot-sheen { transform: translateY(1.4px) scale(.961); transform-origin: 50% 50%; }`（三层同步，眨眼/高光位置一致；`.hdr-idle` 的 `is-land` 回弹动画仍作用在外层）。
- `.hdr-wave`：`transform: translate(-50%, -50%)`（原 -52%）；`@keyframes hdr-wave-pop` 五个关键帧相应改为 -50/-54/-49/-56/-50%。
- `.hdr-act` 默认尺寸更新为 spin 校准值 `width:39.6px; height:44.99px;`（JS 播放时仍覆盖）。
- `.hdr-run`：`width:50.7px; height:44.49px; transform: translate(-50%, -48%) scaleX(-1);`；`@keyframes hdr-run-jitter` 的 translate -48%→-51%。
- 文件头注释补充 Round 41 统一说明。

## 3. JS（`src/js_mascot_act.html`）

- `MASCOT_ACT_GROUPS` 每组增加 `baseY`，并更新 `w/h`：
  - spin `w:39.6, h:44.99, baseY:-0.74`
  - double-bounce `w:43.0, h:45.95, baseY:-1.16`
  - backflip `w:41.6, h:44.35, baseY:-0.37`
  - peekaboo `w:43.6, h:44.44, baseY:-0.42`
- 删除全局 `MASCOT_ACT_BASE_Y = 1.2`；`mascotPlayAct_` 初始 transform 与 `mascotActFrame_` 逐帧 transform 改用 `g.baseY`。
- `keys` 中的跳跃/挤压/旋转幅度未改。

## 4. 发布

- 线上克隆对比：仅 `css_mascot_3d.html`、`js_mascot_act.html` 差异。
- `clasp push --force` → `clasp version "v123: 页头小米各状态统一视觉身高 40px 与脚底基线"` → `clasp deploy -i AKfycbx... -V 123` → 测试部署 @123。
- 静态检查：`checked 80 bad 0`、`index include count: 44`。
