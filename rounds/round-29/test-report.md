# Round 29 测试报告（可动矢量骨骼 + 四肢与表情动画）

- 日期：2026-12-20
- 测试版本：**v98**（测试部署 @98；中间版本 v95 首版骨骼、v96 大米比例/表情/围裙细化、v97 仅版本号、v98 精简未用内联图）；**正式环境未推，仍 v9 @9**
- 测试入口：`https://script.google.com/a/macros/yamibuy.com/s/AKfycbxedk4Dl0KtwjfggtngjBr1E7lhkPPLC6-cpOYitJoMGZID91yxJtu8vuk_olkuAiKV-A/exec`
- 数据安全：全程只读，未写测试副本 / 测试辅助表格 / 正式表；页面内的测试节点（临时加载框、临时庆祝框、欢迎覆盖层）均在验证后移除，未保存任何数据，未发邮件。

## 1440×900 实测（v96 行为 + v98 资源核对）

| 项 | 结果 |
|---|---|
| 页头值班小米 | `#hdr-mascot` 38×38 内为内联 SVG 骨骼（`svg.rig.rig-xiaomi`），截图放大可见圆团子、头顶小尖、红围巾、X 方标、腮红、四肢（`v96-hdr-zoom.png`，已逐张打开查看） |
| 点击跳跃（真实 click） | 230ms 时 `armL=rotate(97.03)`、`armR=rotate(-97.03)`、class `rig rig-xiaomi is-happy is-open`、外层 3D `translate3d(0px,-10.25px,0px) rotateX(0deg) rotateY(23.18deg) rotateZ(7.5deg) scale(.98,1.042)`；1.4s 后 `MASCOT_FX.raf=0`、`tasks=0`、手臂回 `rotate(0.00)`、class 清理、rig 内联 transform 清空 |
| 后台同步态 | `setSyncing(true)` 360ms 时 `armL=rotate(141.08)`、`armR=rotate(-137.11)`、`is-happy is-open`、`is-syncing` 光环出现；`setSyncing(false)` 1s 后 `raf=0`、`tasks=0`、姿态复位（含点头收尾） |
| 指针跟随 | 在小米右侧派发 `pointermove`：`armR=rotate(-26.78)`（同侧抬手）、`face=translate(1.73 0.00)`（眼神跟随）、外层 `rotateY(12.6deg) rotateZ(3.94deg)`；`pointerleave` 800ms 后 `raf=0`、`tasks=0`、`armR=rotate(0.00)`、transform 清空 |
| 空闲性能 | 点击前 / 所有动作结束后 `MASCOT_FX.raf=0`、`tasks=[]`（0fps，无常驻循环）；全页 DOM 节点 513 |
| 开机欢迎近景（冻结帧 t=720ms） | 150px 小米近景，右手抬起挥动、左手自然下垂、张嘴、粉腮红、红围巾与方标清晰，白色气泡「下午好 / 冲刺顺利，…」；`rig:true`（`v95-welcome-greet.png`、`v95-welcome-greet-zoom.png` 已查看） |
| 开机欢迎飞行（冻结帧 380ms） | 双臂像小飞机张开、`> <` 笑眼、张嘴、双腿后飘、外倾旋转，SVG 弧线轨迹与沿途星点可见（`v95-welcome-fly.png`、`v95-welcome-fly-zoom.png` 已查看） |
| 欢迎收尾 | 正常自动加载后 `MASCOT_WELCOME.played=true`、`.mascot-welcome` 不在 DOM、`body.is-welcome` 已移除、`raf=0`、`tasks=0`，页头小米正常显示（`v96-page.png` 已查看） |
| 冷启动大米迈步（真实 `makeLoader`+`startLoader`） | 650ms 时 `legL=translate(53 92) rotate(-16.32)`、`armL=rotate(16.44)`、`MASCOT_FX.tasks=['loader']`；截图可见大米围裙背带、白色前兜 + X 圆标、虚线缝线、摆动的长手臂与两只小脚、身后尘粒（`v96-loader.png`、`v96-loader-zoom.png` 已查看） |
| 完成庆祝举旗小米 | `mascotMakeCheer_()` 含 `[data-p=flag]`；静态收尾姿态 `armL=rotate(142.00)`、红旗在左上方、`> <` 笑眼 / 张嘴 / 双腿小踢；放在深色 toast 上显示正常（`v95-cheer.png`、`v95-cheer-zoom.png` 已查看） |
| 减弱动效 `prefers-reduced-motion: reduce` | 重载后：`mascotReduced_()=true`、欢迎飞行未播放（`played=true`、无 `.mascot-welcome`、无 `is-welcome`）、骨骼仍静态渲染、`raf=0`；点击页头与 `setSyncing(true)` 均不唤醒 rAF（`raf=0`、`tasks=0`、姿态未写）；庆祝只输出静态举旗姿态 `armL=rotate(142.00)`、含旗 |
| 窄屏 700×800 | 重载后 `innerWidth=700`、`overflowX=0`、欢迎飞行按 `<640`/窄屏保护跳过（`played=true`、无覆盖层）、`raf=0`、`tasks=0`、页头小米 38px 正常；恢复 1440×900 后布局正常 |
| 功能回归 | 四个标签文案与计数未变：`时间轴16 / 状态看板16 / 风险清单21 / 例会`；依次点击四个标签，`view-meeting / view-risk / view-timeline / view-kanban` 均正常显示；状态看板 9 列卡片、筛选条、页头操作区正常；`overflowX=0`；当前页 Console **0 errors / 1 warning**（GAS 自身告警） |
| v98 资源核对 | 页面内联样式总长 129,740 字符；`--mascot-xiaomi-3d-hi` 长度 0、`--mascot-xiaomi-3d-full` 长度 0（已移除），`--mascot-xiaomi-3d` 6054、`--mascot-dami-3d` 20902（空状态 / 风险全清仍用）；`rigs=1`、`raf=0`、`tasks=0`、`overflowX=0`、欢迎已播放并清理 DOM |

## 截图清单（均位于 `C:\Users\Willi\rounds\round-29\shots\`，已逐张打开查看）

- `v96-hdr-zoom.png`：页头 38px 骨骼小米（站立静止）。
- `v95-welcome-greet.png` / `v95-welcome-greet-zoom.png`：开机欢迎近景挥手问候（骨骼版）。
- `v95-welcome-fly.png` / `v95-welcome-fly-zoom.png`：飞行姿态 + SVG 轨迹。
- `v96-loader.png` / `v96-loader-zoom.png`：加载卡大米迈步（围裙/前兜/手脚/尘粒）。
- `v95-cheer.png` / `v95-cheer-zoom.png`：完成庆祝举旗小米（深色 toast）。
- `v96-page.png`：1440 状态看板整页（v96 运行态）。
- 旧版对照：`v95-page.png`、`v95-loader.png`、`v95-cheer.png` 中 v95 视角保留，用于对比大米比例修正前后。

## 说明与未做项

- 欢迎动画的挥手段与飞行段用「冻结帧」方式精确截图（直接调用 `mascotWelcomeGreet_(720)` / `mascotWelcomeFly_(380)`），同时验证了正常自动加载全流程（播放一次、落位、DOM 清理、0fps）；没有对真实数据做任何写入。
- 完成庆祝的写入链路（拖拽 / 抽屉保存到 `6.已完成`）沿用 Round 28 的钩子，本轮未改这些文件，因此未重复做写入实测；庆祝小米骨骼与旗面由 `mascotMakeCheer_` + `mascotApplyPose_` 直接验证。
- 正式环境尚未推送，仍为 v9 @9，等待主人验收测试环境后再发布。
