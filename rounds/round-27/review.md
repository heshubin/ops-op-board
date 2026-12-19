# Round 27 审查（两日窄条块也显示完整溢出标题）

- 日期：2026-12-20
- 测试部署：@86；正式仍 v8 @8

## 结论

通过。

## 依据

- 根因明确：`barTextFit` 对两日条块返回 `OP_ONLY`（放得下 OP 号、放不下名称），而 `outLabelNeeded_` 原来只在 `NONE/PILL_ONLY` 才加外侧标签，导致两日条块只剩 `OP-4…`、一日条块反而有完整标题。
- 修改最小：仅 `js_timeline.html` 的 `outLabelNeeded_` 增加 `BAR_FIT.OP_ONLY`；复用现有 `bar-out` 文本、最大宽 170px、左右自适应和内部文字隐藏样式，不改条块尺寸/拖拽/点击/数据。
- 实测 v86：两日条块 boxW=63 也 `show-out`，标题完整且 170px 内不越界；所有 `nm-off/text-off` 条块 0 遗漏、0 越界、0 error；刷新无异常；截图已查看。
