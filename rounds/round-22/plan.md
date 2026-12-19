# Round 22 计划（窄条块文字直接溢出显示，去掉白色附加块）

- 日期：2026-12-19
- 触发：主人截图圈出窄条块旁的白色标签块，要求「可以直接在过窄的需求条上，展示文字，超出来即可，毕竟每个需求都是错开了，展示内容也没什么问题，不要太长超出屏幕或者影响其它功能即可」。
- 范围：只改时间轴窄条块（`.bar-out`）的展示与定位；不改拖动、点击、卡片、数据、权限。

## 改动点

1. `src/css_main.html`
   - `.bar-out` 去掉白底、边框、阴影、圆角、padding 等附加块样式，改为透明文字：`left: 0; padding: 0; color: inherit; font-size: 11px; font-weight: 500; line-height: 16px; max-width: 170px;`，仍 `pointer-events: none`。
   - `.it.out-left > .bar-out` 改为 `left: auto; right: 0`，从条块右侧向左溢出。
2. `src/js_timeline.html`
   - `placeOutLabels_` 去掉邻近条块避让判断；按可视面板左右剩余空间选择向右（从条块左侧起）或向左（从条块右侧起），并把 `maxWidth` 限制为 `min(剩余空间, OUT_LABEL_MAX_PX=170px)`，保证不超出屏幕、过长省略。
   - 常量 `OUT_LABEL_GAP_PX` 不再需要，替换为 `OUT_LABEL_MAX_PX`。
3. `src/js_timeline_items.html`：更新相关注释。

## 验收

- 窄条块（放不下内部文字、或子行文字自然宽度放不下）直接显示完整文字，无白底附加块，文字从条块上起并溢出。
- 文字不超出时间轴可视面板；靠近右边缘时自动从条块右侧向左溢出。
- 0 console error；不影响拖动/点击（文字 `pointer-events: none`）；不写表格；正式环境不动。
