# Round 32 测试报告（眨眼 / 挥手小跳 / 快跑帧动画）

- 日期：2026-12-21
- 测试版本：**v106**（测试部署 @106；v105 首版、v106 修复页头动画条溢出）；**正式环境未推，仍 v9 @9**
- 测试入口：`https://script.google.com/a/macros/yamibuy.com/s/AKfycbxedk4Dl0KtwjfggtngjBr1E7lhkPPLC6-cpOYitJoMGZID91yxJtu8vuk_olkuAiKV-A/exec`
- 数据安全：只读检查，未写任何表格；页面内临时 DOM 改动仅用于截图核对，之后已重新加载页面。

## 实测结果

| 项 | 结果 |
|---|---|
| 新资源 | `--mascot-run` 35854、`--mascot-wave` 44494、`--mascot-hero-blink` 1978、`--mascot-dami-blink` 1318（字符）；页头 `.hdr-figure` 3 个，旧 `.mascot-aura` 节点 0 个（`auraGone: true`），`raf=0 / tasks=0` |
| 点击页头小米 | 触发 `is-wave`，产生 6 个 CSS 动画；冻结在 620ms 时动画条 `transform: matrix(1,0,0,1,-216,0)`（第 5 格「> < 笑眼跳起」），`.hdr-wave` opacity 1 / `.hdr-idle` opacity 0；截图 `v106-wave-zoom.png` 可见小米双手举起、眯眼张嘴的小跳帧，且只显示单帧（修复前串格到 4 个的问题已消失） |
| 挥手自动收回 | 点击后 `MASCOT_HEAD.waveEndTimer` 840ms 触发，`is-wave` 移除；截图/状态回到静止；`blinkTimer` 与 `waveTimer` 均已登记（待机眨眼 + 主动挥手） |
| 刷新快跑（真实点击 `#btn-refresh`） | 600ms 时 `class=mascot-stage hdr-mascot is-run`、`.hdr-speed` opacity 1、`.hdr-run .strip-anim` 动画 running；截图 `v106-run-zoom.png` 可见小米原地摆臂迈腿奔跑 + 左侧速度线，旧蓝色光环已不存在 |
| 刷新完成 | 更新于 10:30→10:35，完成后 class 回到 `mascot-stage hdr-mascot`、`raf=0、tasks=0`、`overflowX=0、aura=false`；刷新流程正常 |
| 同步结束动效（`setSyncing(false)` 时序） | 80ms：`is-land`；410ms：`is-land is-wave`（回弹后挥手）；1410ms：class 清空为静止、`raf=0、tasks=0` |
| 眨眼 | 手动切 `is-blink` 时 `.mascot-blink` opacity=1（截图 `v106-blink-zoom.png` 页头显示闭眼弧）；高分辨率合成预览 `_preview_blink.png` 无接缝；大米眨眼预览 `_preview_dami_blink.png` 单眼闭合正常 |
| 动画条素材 | `run-strip-prev.png`（6 帧快跑：脚/手交替、围巾摆动）、`wave-strip-prev.png`（站立→眨眼→抬手→挥手→跳起→落回）已逐张打开确认 |
| 减弱动效 `reduce` | 模拟后 `mascotReduced_()=true`；点击 + `setSyncing(true)` 350ms：class 保持普通态、`raf=0、tasks=0`、`.hdr-run/.hdr-wave` 计算样式 `display:none`；关闭同步后仍 `raf=0` |
| 错误 | 当前页 Console **0 errors / 1 warning** |

## 截图与预览（已逐张打开）

- `C:\Users\Willi\rounds\round-31\run-strip-prev.png`、`wave-strip-prev.png`：两张 Gemini 动画条素材。
- `C:\Users\Willi\rounds\round-31\puppets\_preview_blink.png`、`_preview_dami_blink.png`：眨眼覆盖层效果。
- `C:\Users\Willi\rounds\round-31\v106-wave-zoom.png`：页头点击后的挥手小跳帧。
- `C:\Users\Willi\rounds\round-31\v106-run-zoom.png`：页头刷新中的快跑帧 + 速度线。
- `C:\Users\Willi\rounds\round-31\v106-blink-zoom.png`：页头眨眼帧。
- 过程对照：`v105-wave-zoom.png`（修复前动画条未裁切串格，已由 v106 修复）。

## 说明

- 页头与加载的帧动画、眨眼全部用 CSS（`transform` 逐格 + opacity 切换），仅配合 setTimeout 定时，不常驻 rAF；空闲时 `raf=0 / tasks=0`。
- 欢迎顶部动画与完成庆祝沿用 Round 31 逻辑，未改接口；欢迎落位仍调用 `headLand()`，现在会追加回弹 + 挥手。
- 正式环境未推送，仍 v9 @9，等待主人验收测试环境后再发布。
