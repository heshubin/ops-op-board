# Round 37 测试报告（测试部署 @118）

- 日期：2026-12-22；环境：测试部署 `.../exec?v=118`（测试副本只读，未写表格）；Playwright MCP，视口 1536×825（另测 1280×1100）。
- 截图已逐张查看：`C:\Users\Willi\rounds\round-37\shots\overlay-visible.png`（右侧可见细滑块）、`overlay-hidden.png`（滑块淡出后无残留）。

## 1. 滚动条不占布局宽度、四 Tab 宽度恒定

- `window.innerWidth - documentElement.clientWidth = 0`（1536-1536、1280-1280）→ 原生滚动条不占任何布局宽度。
- 默认视口逐个切换 4 个 Tab：
  - 时间轴：scrollHeight 1502 / 可滚；状态看板：1205 / 可滚；风险清单：2109 / 可滚；例会：825 / 不可滚；
  - 四个 Tab 的 `mainW / bodyW / topW / clientW` 全部恒为 **1536**（集合 `[1536]`）。
- 大视口 1280×1100 再测：时间轴 1912、状态看板 1403、风险清单 2255 可滚，例会 1100 不可滚；四 Tab 宽度恒为 **1280**（集合 `[1280]`）。
- 结论：Tab 切换（含可滚 ↔ 不可滚）不再出现宽度跳变。

## 2. 悬浮滑块行为

- 滚动 420px 后（160ms 内）：`#ob-scrollbar` 为 `ob-scrollbar is-on`，拇指 `height=451px`、`translate3d(0,232px,0)`，滚动位置 420 正确。
- 停止滚动 1.4s 后：类名回到 `ob-scrollbar`（淡出），无残留显示。
- 鼠标靠近右边缘（模拟 `pointermove` clientX=innerWidth-5）：80ms 内 `is-on` 出现；1.35s 后自动淡出。
- 拖拽：显示后拇指中心命中测试为 `ob-scrollbar-thumb`；按下 → `is-on is-drag`，向下拖 46px → `scrollY=84`、拇指 `translate3d(0,48px,0)`；松开 → 移除 `is-drag` 保持显示，1.35s 后淡出。
- 不拦截内容：滑块隐藏时在右边缘同位置命中测试返回页面元素（`MAIN` / `tabs`），不是 overlay/thumb；可见时仅拇指 6px 区域可交互。
- 例会 Tab 无滚动内容时：拖动/靠近不显示滑块（不可滚动直接隐藏）。

## 3. 回归 / 无障碍

- 减弱动效（`reducedMotion: reduce`）：滚动 360px 后仍显示滑块（`is-on`，`transition-duration: 0s`），1.35s 后隐藏 → 功能可用、无过渡动画。
- 内部滚动容器不受影响：例会 Tab 的 `.meeting-grid .card` 仍为 `overflow-y:auto`、`scrollbar-width:thin`。
- 空闲：无新增 rAF（`MASCOT_FX.raf=0`），隐藏后无需残留定时器。
- Console：`0 errors / 1 warning`（既有）。
- 主功能：四个 Tab 正常切换、时间轴正常渲染与滚动。
- 静态检查 `checked 80 bad 0`、`index include count: 44`。
- 发布：测试部署 @118；正式未推（v9 @9）；未新建部署、未动「PD 看板 应用」。
