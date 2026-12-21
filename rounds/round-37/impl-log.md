# Round 37 实现记录（悬浮滚动条）

- 日期：2026-12-22；测试部署 @118（单一版本，正式未推仍 v9 @9）
- **`src/css_main.html`**（+24 行，位于 `[hidden]` 之后）：
  - `@supports selector(::-webkit-scrollbar) { html::-webkit-scrollbar { width:0; height:0; } }` 隐藏页面纵向原生滚动条；
  - `@supports not selector(::-webkit-scrollbar) { html { scrollbar-width:none; } body, body * { scrollbar-width:auto; } }` 回退且不伤内部滚动容器；
  - `.ob-scrollbar`（fixed right 12px，`pointer-events:none`，opacity 过渡 .18s，`.is-on` 显示，`.is-drag` 关闭过渡）、`.ob-scrollbar-thumb`（6px 宽圆角、`rgba(17,24,39,.26)`，hover/drag `.44`，默认 `pointer-events:none`，仅 `.is-on` 下 `auto`）、`prefers-reduced-motion` 去过渡、`@media print` 隐藏。
- **`src/js_scroll_overlay.html`**（新文件，177 行，IIFE 无全局污染）：
  - `metrics()` 取 `innerHeight/scrollHeight/scrollY`；`render()` 计算滑块高度（≥32px，按视口/文档比例）与 `translate3d` 位置，不可滚动时隐藏；
  - `onScroll`（scroll/resize 被动监听）用 rAF 合并更新、`.is-on` 显示、`scheduleHide` 1.1s 后淡出；拖拽中不隐藏；
  - `onPointerMove`（被动）鼠标在右侧 18px 内显示并重置隐藏计时；触控/笔忽略；
  - `onThumbDown/Move/Up` 指针拖拽：`setPointerCapture`（失败忽略）、位移按 `max / (vh - pad - thumbH)` 换算 `scrollTo`、`lostpointercapture` 兜底结束、结束后延迟淡出；
  - 无 Idle 定时器/无 rAF 常驻。
- **`src/index.html`**：`<div class="ob-scrollbar" id="ob-scrollbar" aria-hidden="true"><span class="ob-scrollbar-thumb" id="ob-scrollbar-thumb"></span></div>`（toast 之后）；`<?!= include_('js_scroll_overlay') ?>`（`js_sticky` 之后、`js_delight` 之前）；include 数 44。
- 静态检查 `checked 80 bad 0`；线上克隆对比仅 3 个文件差异（css_main / index / 新增 js_scroll_overlay）→ `clasp push` → v118 → 测试部署 `-V 118`。
- 归档：`rounds/round-37/scripts/verify_r37.js`、`parse_r37.py`；截图 `C:\Users\Willi\rounds\round-37\shots\overlay-visible.png` / `overlay-hidden.png`。
