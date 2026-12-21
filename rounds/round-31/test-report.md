# Round 31 测试报告（官方 3D 形象 + 顶部局部背景欢迎）

- 日期：2026-12-21
- 测试版本：**v103**（测试部署 @103；v101 首版上屏，v102/v103 调整欢迎起点与气泡避让）；**正式环境未推，仍 v9 @9**
- 测试入口：`https://script.google.com/a/macros/yamibuy.com/s/AKfycbxedk4Dl0KtwjfggtngjBr1E7lhkPPLC6-cpOYitJoMGZID91yxJtu8vuk_olkuAiKV-A/exec`
- 数据安全：只读检查，未写任何表格；页面内临时测试节点（加载框 / 庆祝框 / 欢迎层）验证后已移除。

## 1440×900 实测

| 项 | 结果 |
|---|---|
| 资源与替换 | 旧 `--mascot-xiaomi-3d` 长度 0、`--mascot-dami-3d` 长度 0；新变量：hero 14322、fly 12894、flag 15818、dami 26342（字符，base64）；页面内 `.rig` 骨骼节点 0 个；页头 `.mascot-art` 背景为 `data:image/webp;base64,...` |
| 页头 3D 小米 | 42×42，放大截图 `v102-header-zoom.png` 显示官方 3D 软胶风采表情、红围巾、X. 方标清晰，与屏幕截图一致 |
| 页头交互（真实 click / pointer） | 空闲 `raf=0,tasks=0`；点击后 360ms：`rigT = translate3d(0px,-20.02px,16.38px) rotateY(69.44deg) rotateZ(8.24deg) scale(.984,1.034)`、`class` 含 `is-jump`、阴影 `scale(0.59)`；1.4s 后 `raf=0,tasks=0`、transform 清空；指针在右侧：`rotateY(17.38deg)`、高光 `--sheen-x=70.8%`、阴影 `scale(0.645)`；同步：`aura=true`、`translate3d(0,-2.57px,3.16px) rotateX(3.56deg) rotateY(15.73deg)`；离开后 `raf=0,tasks=0`、transform 清空 |
| 顶部欢迎·问候帧（T=680ms） | 带高 147px、p0=(907.2,97)、p3=(1221.25,25.5)、气泡 left=953/top=55、`bubbleOp=1`、`auroraOp=1`；截图 `v103-greet-zoom.png`：顶部带内暖色极光 + 3D 飞行小米从留白处飞出，玻璃气泡「早上好 / 新的一天，稳稳推进」完整可读，不遮左侧筛选控件 |
| 顶部欢迎·飞行中段（T=1250ms） | fly `translate3d(1094.7px,-1.8px,0) rotate(-4.05deg) scale(.706)`、`trailOp=1`、气泡 0.04 淡出；截图 `v103-fly-zoom.png`：暖色弧线轨迹 + 星点 + 小米飞向页头 |
| 顶部欢迎·落位与清理（T=1900 / 2400ms） | T=1900：`landed=true`、`isWelcome=false`、`flyOp=0`、`MASCOT_HEAD.land` 已触发、页头恢复；T=2400 后 `active=false`、`.top-welcome` 不在 DOM、`isWelcome=false`、`raf=0`、`tasks=0`、`overflowX=0` |
| 冷启动 3D 大米 | 真实 `OB.mascot.makeLoader/startLoader`：520ms 时 `rigT = translate3d(1.31px,-2.79px,0) rotateZ(1.92deg) rotateY(-3.53deg) scale(.987,1.019)`、`tasks=['loader']`；截图 `v102-loader-zoom.png`：官方 3D 大米推车、白色围裙与 X 标清晰，无变形 |
| 完成庆祝 3D 举旗小米 | `mascotMakeCheer_` 背景为 WebP；截图 `v102-cheer-zoom.png`：暗色 toast 上 3D 举旗欢呼小米（> < 笑眼、张嘴、红旗）清晰立体 |
| 减弱动效 | 模拟 `reduce`：`mascotReduced_()=true`、探针 `.top-welcome` `display:none`；点击页头 + `setSyncing(true)` 320ms 后 `raf=0,tasks=0`、`rigT=''`；`decorateToast` 只插入静态庆祝小米、`fx-confetti` 画布 0 个、`tasks=0` |
| 窄屏 700×800 | 重载后 `innerWidth=700`、`overflowX=0`、欢迎跳过（`played=true`、无 `.top-welcome`、无 `is-welcome`）、`raf=0`、`tasks=0`、页头 42px 正常 |
| 回归与错误 | 四个标签计数 时间轴16 / 状态看板16 / 风险清单21 / 例会；各视图截图中时间轴、筛选条、状态卡片布局正常；当前页 Console **0 errors / 1 warning** |

## 截图（`C:\Users\Willi\rounds\round-29\shots\`，已逐张打开查看）

- `v102-header-zoom.png`：页头 42px 3D 小米。
- `v103-greet.png` / `v103-greet-zoom.png`：顶部局部背景欢迎（问候 + 玻璃气泡 + 极光）。
- `v103-fly.png` / `v103-fly-zoom.png`：飞行中段（弧线轨迹 + 星点）。
- `v102-loader.png` / `v102-loader-zoom.png`：3D 大米推车加载。
- `v102-cheer.png` / `v102-cheer-zoom.png`：3D 举旗小米庆祝。
- 生成素材原始图与抠图：`C:\Users\Willi\rounds\round-29\gem-xiaomi-*.png`、`C:\Users\Willi\rounds\round-31\xiaomi-*.png`（抠图后预览已查看）。

## 说明

- 欢迎动画的问候/飞行/落位帧用「冻结时间点」精确截图，同时自然加载自动播放走完整流程（播放一次、落位、DOM 清理、0fps）已在页面状态中验证。
- 正式环境未推送，仍 v9 @9，等待主人验收测试环境后再发布。
