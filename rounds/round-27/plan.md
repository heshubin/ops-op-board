# Round 27 计划（两日窄条块也显示完整溢出标题）

- 日期：2026-12-20
- 触发：主人截图反馈「占一个日期的标题出来了，占两个日期的标题没有展示出来」。
- 根因：`js_timeline.html` 的 `outLabelNeeded_()` 只对 `BAR_FIT.NONE` / `PILL_ONLY`（内部连 OP 号都放不下）返回 true；占两天的条块宽度约 63px，放得下 OP 号但放不下名称，`barTextFit()` 返回 `BAR_FIT.OP_ONLY`，不会加外侧溢出标签，所以内部只剩 `OP-4…`，标题没显示；占一天的条块是 `NONE`，外侧文字正常显示。
- 方案：`outLabelNeeded_()` 把 `BAR_FIT.OP_ONLY` 也纳入需要外侧标签（仍只对非汇总、非缓冲的条块生效）；CSS 原有 `.it.show-out > .op/.nm/.sub { display:none }` 会隐藏内部截断 OP 号，由 `.bar-out` 显示完整「OP 号 + 名称」（最多 170px、按可视区域选方向，不越界）。不改宽高、拖拽、点击和数据。
