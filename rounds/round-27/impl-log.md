# Round 27 实现记录（两日窄条块也显示完整溢出标题）

- 日期：2026-12-20
- 文件：`src/js_timeline.html`
  - `outLabelNeeded_()`：条件从 `fit === BAR_FIT.NONE || fit === BAR_FIT.PILL_ONLY` 改为再加上 `fit === BAR_FIT.OP_ONLY`，并补中文注释。
- 其他不改：`barOutText()` 已返回 `OP-xxxxx 名称`；`placeOutLabels_()` 仍按左右空间和 `OUT_LABEL_MAX_PX` 限宽；`updateEdges` 会加 `.show-out`、`.out-right/left` 并隐藏内部 `.op`。
- 发布：静态 `checked 74 bad 0`、`index include count: 36`；`clasp push -f`（远程回读一致）；版本 86/87 内容相同，测试部署 `@86`（测试入口 `?v=86`）。正式环境未推，仍 v8 @8。
