# Round 33 测试报告（动画细腻化）

- 日期：2026-12-21
- 测试版本：**v110**（测试部署 @110；v108 首版、v109/v110 收敛点击跳跃幅度）；**正式环境未推，仍 v9 @9**
- 测试入口：`https://script.google.com/a/macros/yamibuy.com/s/AKfycbxedk4Dl0KtwjfggtngjBr1E7lhkPPLC6-cpOYitJoMGZID91yxJtu8vuk_olkuAiKV-A/exec`
- 数据安全：只读检查，未写任何表格；临时 DOM（加载测试卡）仅在页面内新增，之后已重新加载页面。

## 实测结果

| 项 | 结果 |
|---|---|
| 新资源与常量 | `--mascot-run` 30766、`--mascot-jump` 37738、`--mascot-dami-run` 38950（字符）；`OB.ui.UX3.LOADING_STAGE_SWITCH_MS = 2800`（原 1800）；页头 4 个 `.hdr-figure`；`#hdr-mascot-rig` 首个子节点是 `.hdr-speed`（DOM 顺序 + z-index 均在人物之后/之下）；Console 0 errors / 1 warning |
| 速度飞影在人物背后 | `.hdr-speed` 计算 `z-index:0`、`.hdr-run` `z-index:1`；冻结快跑帧截图 `v108-run-zoom.png`：速度线与尘团位于小米左侧身后，不再压过身体/脸；8 格动画条冻结 420ms 时 `translateX(-196px)`（第 5 格大跨步） |
| 点击跳跃 + 转身 | 点击后 `class=hdr-mascot is-jump`，9 个 CSS 动画；冻结 560ms 时跳跃条 `translateX(-200px)`（第 5 格背侧转身，围巾与身体立体转动），`.hdr-jump` opacity 1、idle 隐藏；`v109-jump-zoom.png`、`v108-jump-zoom.png` 可见小米腾空转身、地面阴影分离；v110 实测 `figTop=+1`、`overflowX=0`，不再切到屏幕顶部外 |
| 8 帧素材 | `gem-run8-sheet-prev.png`、`gem-jump-sheet-prev.png`、`gem-dami-sheet-prev.png` 与重排后的 `jump-strip-prev.png` 已逐张查看：快跑 8 帧手脚交替，跳跃 8 帧含蹲/跳/侧身/背身/落地/挥手，大米推车 8 帧含迈步与眨眼 |
| 加载动画 + 文案延长 | 模拟加载卡：`.sk-figure` 存在、8 格条冻结 320ms 时 `translateX(-264px)`（第 4 格，带眨眼）、`tasks=['loader']`；截图 `v108-loader-zoom.png` 可见 3D 大米推车行走帧与提示文案；`LOADING_STAGE_SWITCH_MS=2800` 已生效（提示多留 1 秒） |
| 顶部欢迎双段飞行 | 1440 实测：`bandH=147`、起点 `(1152,101)`、Logo 转身点 `(335,89)`、页头目标 `(1220,26)`、两段长度 818 / 889px；T=1160ms：`face=0.383`（翻转中）、`translate(284.2,42.6) rotate(5.54deg) scale(1.111)`、光环 `opacity 0.83`、气泡 `(822,55)`，截图 `v108-turn-zoom.png` 可见小米在 Logo 旁空中翻转 + 金色光环 + 整条 S 形光尾；T=1900ms：`face=-1`、飞在右侧空白（中心约 737,83）、气泡淡出中，截图 `v108-right-zoom.png` 可见朝右飞行 + S 光尾与星点；T=2600 落位 `landed=true、isWelcome=false、headCls 含 is-land`；T=3100 后 `active=false、无 .top-welcome、raf=0、tasks=0` |
| 空闲与降级 | 点击/加载冻结验证时 `raf=0、tasks=0`（帧动画为 CSS 合成层动画）；`prefers-reduced-motion` 样式块已覆盖 `.hdr-jump / .sk-figure / .hdr-speed b / .top-ring`（静态首帧保留，动画关闭） |
| 主功能 | 页面正常加载、四标签计数正常、刷新时间 `11:25 → 11:35` 自动更新成功；`overflowX=0` |

## 截图 / 预览（已逐张打开）

- `C:\Users\Willi\rounds\round-31\gem-run8-sheet-prev.png`、`gem-jump-sheet-prev.png`、`gem-dami-sheet-prev.png`、`jump-strip-prev.png`
- `v108-run-zoom.png`（8 帧快跑 + 后置速度线）、`v108-jump-zoom.png` / `v109-jump-zoom.png`（腾空转身帧）、`v108-loader-zoom.png`（大米推车行走加载）、`v108-turn-zoom.png`（Logo 旁翻转 + 光环 + 气泡 + S 轨迹）、`v108-right-zoom.png`（朝右飞向页头）

## 说明

- 欢迎动画在自然加载时已自动完整播放并清理（`welcomePlayed=true、DOM 无残留`），各阶段帧通过冻结时间点精确截图核对。
- 正式环境未推送，仍 v9 @9。
