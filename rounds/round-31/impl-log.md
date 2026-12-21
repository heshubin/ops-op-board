# Round 31 实现记录（官方 3D 形象 + 顶部局部背景欢迎）

- 日期：2026-12-21
- **3D 资产（Gemini 网页版，会话 `9d57929916836c9f`）**：上传官方设定线稿「小米 (1)」+ 官方 3D 渲染「小米.png」「大米.png」作参考，生成 3 张同风格 3D 软胶渲染（纯绿 `#00FF66` 背景）：
  - `gem-xiaomi-wave.png`（1752×2336）：正面站立、右手挥动、微笑；
  - `gem-xiaomi-fly.png`（2336×1752）：小超人飞行、`> <` 笑眼张嘴、红围巾后飘；
  - `gem-xiaomi-flag.png`（1752×2336）：跳起举手挥小红旗、`> <` 笑眼欢呼。
  - 抠图脚本 `rounds/round-31/scripts/cutout_mascot.py`：按背景绿距离（42–150）计算平滑 alpha、边缘反混色去绿溢色、按 alpha 裁边（4% 留白）→ `xiaomi-wave.png`（1471×1475）、`xiaomi-fly.png`（1828×1304）、`xiaomi-flag.png`（1682×1653）。
  - 资源压缩脚本 `rounds/round-31/scripts/gen_css_mascots_r31.py`：裁透明边后按高度 300 / 220 / 260 / 240 生成 WebP（q82 method6 alpha q92），实测 10/9/11/19 KB（合计 51.9KB → base64 后 `src/css_mascots.html` 68KB），变量名 `--mascot-hero / --mascot-fly / --mascot-flag / --mascot-dami`；旧变量与旧图全部移除。
- **删除**：`src/js_mascot_rig.html`（手绘 SVG 骨骼），`index.html` 去掉 `js_mascot_rig` include。
- **重写 `src/js_mascot_stage.html`**（703 行，函数均 ≤119 行）：
  - 保留共享 rAF 调度器（`MASCOT_FX`、`mascotWake_/mascotSleep_/mascotFrame_`）、缓动/贝塞尔工具与 `OB.mascot` 接口（`decorateToast / makeLoader / startLoader / stopLoader / setSyncing / headLand / reduced`）；
  - 页头：42px 3D 图 + `.mascot-sheen` 遮罩高光；指针跟随（rotateX/rotateY/rotateZ + translateZ + 前移 -1.8px，高光 --sheen-x/y 跟随，落影缩放）；点击跳跃翻转 980ms（360° rotateY + 22px 上跳 + 挤压回弹 + 高光扫过 + is-jump）；歪头张望 1080ms；同步轻摆 + 光环；落位回弹 480ms；无活动时清空 transform 并停 rAF；
  - 加载：`mascotLoaderFrame_` 驱动 3D 大米推车 `translate3d/rotateZ/rotateY/scale` 弹性滑行 + 阴影缩放 + 40×24 尘粒画布（约 170ms 一粒，重力/淡出）；无 canvas 也能运行；
  - 庆祝：`mascotMakeCheer_` 构建 3D 举旗小米 + 星芒，CSS 负责 3D 跃出；`mascotBurstConfetti_` 重写为 Canvas 2D 物理彩屑（上扇喷发、阻尼、重力 720px/s²、矩形/圆/菱形、六色品牌色、寿命 0.95–1.5s、播完或超 2.4s 移除画布）。
- **重写 `src/js_mascot_welcome.html`**（336 行）：顶部局部背景动画 `MASCOT_WELCOME`；`mascotWelcomeGeo_` 测量 `.topbar` / `#tabs` / `#filterbar` 下沿得到带高（1440 下 147px），起点 `sx = max(300, min(max(820, vw*0.63), vw-300))`、`sy = bandH - 50`（实测 1440：p0=(907.2, 97)，p3=(1221.25, 25.5)），三次贝塞尔弧线；飞行小米 110×78（CSS `scaleX(-1)` 朝右）；气泡 `left = p0.x + 46 = 953`、`top = barBottom + 3 = 55`，`z-index:2` 高于飞行层，140ms 弹入、1260ms 起淡出；极光 0–360ms 渐入、2380ms 前淡出；落位时移除 `body.is-welcome`、隐藏飞行层并调用 `OB.mascot.headLand()`；结束销毁 `.top-welcome` 与 rAF。
- **重写 `src/css_mascot_3d.html`**：舞台/页头 42px/加载 96×88/庆祝 56px/空状态/顶部欢迎（极光 orbs、扫光 beam、星点、SVG 轨迹、玻璃气泡、飞行层，z-index 1/2）、减弱动效与 `body.is-welcome .hdr-mascot{opacity:0}`。
- **`index.html`**：`#hdr-mascot-rig` 恢复 `.mascot-art` + `.mascot-sheen` 两层；include 仅保留 `js_mascot_stage` + `js_mascot_welcome`。
- 静态检查：`checked 77 bad 0`、`index include count: 42`。
- 发布（仅测试）：`clasp push --force` → `clasp version`（clasp 偶发连占版本号，最终 101/102/103）→ 固定测试部署 `-V 101 → 102 → 103`；正式未推，仍 v9 @9。
