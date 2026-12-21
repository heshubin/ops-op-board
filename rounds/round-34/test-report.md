# Round 34 测试报告（测试部署 @113）

- 日期：2026-12-21；环境：测试部署 `AKfycbxedk4.../exec?v=113`（测试项目 + 测试副本，只读，未写任何表格）。
- 走查方式：Playwright MCP 在 `/blank` 应用 iframe 内逐帧冻结 + 截图，PIL 拼 contact sheet 后逐张 Read 查看；截图原图在 `C:\Users\Willi\rounds\round-34\shots\`，拼图在 `C:\Users\Willi\rounds\round-34\sheets\`。

## 1. 刷新快跑：飞影归位（反馈 1）

- 实测几何（1440 宽）：mascot `1198..1242`，`.hdr-speed` `1180..1212`（在小米左侧 = 跑动方向后方），`#hdr-updated` 起点 `1252`（不被遮挡）；`z-index`：speed `0` / 人物层 `1`，DOM 顺序 speed 在人物前。
- 快跑帧：`.hdr-run` 已水平翻转（`scaleX(-1)`），8 帧 `mascot-strip-8` 0.72s 循环；采样 T=0..630ms strip 位移 0 → -49 → ... → -343（8 格完整循环）。
- 速度线/尘团动画：`is-run` 时 `animation-play-state: running`，220ms 内 3 条速度线 x 坐标从 `1194.3/1194.8/1188.3` 变到 `1180.7/1180/1194`（向左后方掠过）；尘团从脚边向左上飘散。
- 拼图 `run8.png`（4 倍放大 8 帧）逐帧查看：小米朝右跑向「更新于」，橙色/蓝色速度线与尘点全部在身体左后方，不再出现在身前。
- **顺手修复**：空闲时速度线/尘团 5 个 CSS 动画之前一直在 running；v113 改为默认 paused 后，自然播完欢迎的空闲页 `runningAnims=[] / animCount=0`、`raf=0 / tasks=[]`。

## 2. 欢迎 3D 掉头（反馈 2）

- 时间线（1440 宽）：左飞 140–1100ms（静态飞行图，art opacity 1、turn 0）；转身 1100–1660ms（art 0、turn 1）；右飞 1660–2840ms（沿用 turn 末帧 `-87.5%`）；2860ms 落位（`landed=true`、fly opacity 0）；3080ms 结束销毁。
- 8 帧逐帧核对（按逆缓动求时刻，抓图 `turn8_frames.png`）：`1240 / 1302 / 1339 / 1368 / 1392 / 1421 / 1458 / 1520` 对应 strip `translateX(0 / -12.5% / -25% / -37.5% / -50% / -62.5% / -75% / -87.5%)`，截图逐帧可见 左飞 → 左前 3/4 → 侧面 → 背 3/4 → 完整背面（后脑勺/围巾）→ 右后 3/4 → 右侧面 → 朝右飞，透视/遮挡真实，无镜像squash 白块；光环 `opacity 0.56→0.88→0.39` 随转身脉冲。
- 全流程拼图 `welcome_c_flow.png`、`welcome_a_left.png`、`welcome_b_right.png` 查看：气泡、光尾分段描出、星星、落位回弹正常；无 `--face` 翻转残留。

## 3. 点击小米：12 帧跳跃转体（反馈 3）

- 12 帧冻结（`jump12.png`，4 倍放大，T=`40/132/227/312/402/500/602/722/842/940/1030/1160`）：strip 位移 `0 → -38.8 → -77.6 → -116.4 → -155.2 → -194.0 → -232.8 → -271.6 → -310.4 → -349.2 → -388.0 → -426.8`（12 格逐帧），截图依次为 站立 → 下蹲蓄力 → 蹬地举臂 → 腾空 → 起转 → 侧面 → 后 3/4 → 背面 → 右后 3/4 → 转回正面 → 落地缓冲 → 起身挥手。
- 同步弧线/阴影：`.hdr-jump` 高度 44 / 宽度 38.8（帧格比 0.881），挤压拉伸（下蹲 `40.5×40.7`、腾空 `45.5×38`、落地 `40.5×40.7`），阴影宽从 28.1 缩到 17.7 再回到 28，峰值不被裁切（12 帧 `figTop` 最小 `+0.1`，页头顶部 `0`）。
- 自然播放：点击后 300ms 动画在跑（strip `-116.391` = 第 4 帧），1.6s 后类名回到 `mascot-stage hdr-mascot`，`raf=0 / tasks=[] / animCount=0`。
- 12 帧节奏（1.25s）：蓄力 80+105ms、蹬地 85ms、腾空 85+95+100+105ms、最高点 135ms、下落 105+90ms、落地 90ms、起身挥手停留至 100% — 与 `hdr-jump-hop` 百分比一致。

## 4. 回归（反馈 4 关联）

- 减弱动效（`emulateMedia reducedMotion: reduce` + 重载）：`played=true, active=false, hasDom=false, isWelcome=false`；`.hdr-jump/.hdr-wave/.hdr-run` 均 `display:none`，`.hdr-idle opacity=1`，`raf=0 / tasks=[]`。
- 自然加载（不冻结）：欢迎完整播完，`played=true, active=false, landed=true`，无 `.top-welcome`、无 `is-welcome`，类名干净，`raf=0 / tasks=[] / runningAnims=[]`，`updated=更新于 13:16`；`--mascot-turn`、`--mascot-jump` 变量已注入。
- Console：`0 errors / 1 warnings`（既有告警）；`verify_r34.js` 监听 pageerror/console error 收集为空。
- 主功能：未改数据/权限/保存逻辑；`OB.mascot` 对外接口未变。

## 5. 发布

- 线上测试项目克隆对比：仅 `css_mascot_3d.html`、`css_mascots.html`、`js_mascot_stage.html`、`js_mascot_welcome.html` 4 个文件与本地不同（其余 73 个文件哈希一致）。
- v111 → v112 → v113（v112 的空闲暂停因 `:nth-child` 速记优先级未生效，v113 提升选择器后实测 `animCount=0`）；固定测试部署更新至 **@113**；正式未推，仍 v9 @9；未新建部署，未动「PD 看板 应用」。
