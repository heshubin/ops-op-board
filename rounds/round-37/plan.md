# Round 37 计划：页面滚动条悬浮化（不占布局宽度，Tab 切换不抖动）

- 日期：2026-12-22；测试部署 @118；正式未推（仍 v9 @9）
- 主人反馈：界面右侧滚动条占空间；四个 Tab 中有的能滚、有的不能滚，切换时页面宽度跳变，不自然。

## 根因

- 页面滚动在 window（`html/body` 默认滚动）；四个 `.view` 高度不同：长 Tab（时间轴/状态看板/风险清单）出现经典纵向滚动条占约 15px，短 Tab（例会）无滚动条 → `documentElement.clientWidth` 变化 15px，`main/.topbar` 宽度随之跳变。
- 仅用 `scrollbar-gutter: stable` 会一直保留 15px 沟槽，仍占空间，不符合「不占用空间」。

## 方案

1. **隐藏原生纵向页面滚动条**（不占布局宽度）：
   - `@supports selector(::-webkit-scrollbar) { html::-webkit-scrollbar { width: 0; height: 0; } }`（Chromium/WebKit）；
   - Firefox 回退：`html { scrollbar-width: none }`，`body, body * { scrollbar-width: auto }` 保护内部滚动容器（如 `.meeting-grid .card` 的 thin）。
   - 只作用于 `html` 自身，内部滚动容器（抽屉、卡片、弹层、看板横向滚动）保持原生滚动条。
2. **悬浮滑块**（新文件 `js_scroll_overlay.html` + `css_main.html` 样式 + `index.html` 标记）：
   - 固定右侧 `width:12px`、`pointer-events:none` 的轨道，内含 6px 圆角滑块，`position:fixed` 不占布局；
   - 滚动时（rAF 合并更新）或鼠标进入右侧 18px 时淡入，停止操作 1.1s 后淡出；页面不可滚动时自动隐藏；
   - 滑块可见时才 `pointer-events:auto`，支持按住拖拽按轨道比例滚动；隐藏时不拦截右边缘点击；`z-index:58`（低于弹窗 60 / toast 70）；
   - 滚轮/键盘/触控/触摸板沿用原生滚动；`prefers-reduced-motion` 关闭过渡；打印隐藏；空闲无 rAF、无常驻定时器。
