# Round 20 计划（泳道负载块再收紧内间距/行距）

- 日期：2026-12-19
- 触发：主人反馈 v75 仍偏高，要求「保持和这中的内间距一致，紧凑 矮一些」「但所所有保持等宽，不错位就好」。
- 范围：只改 `src/css_admin.html` 泳道负载块样式；不改 JS、负载计算、点击明细、Hover 文案、数据。

## 改动点

1. `.grp .lane-load`：`gap` 4px→3px，`margin-top` 6px→4px；列宽仍 `repeat(auto-fill, 48px)` + `justify-content: start`。
2. `.ld`：`padding` 3px 2px→1.5px 2px，`line-height` 1.15→1.08；宽度仍固定 48px、圆角 6px。
3. `.ld small`：`line-height` 1.15→1.08；字号 9.5px 不变。
4. `.ld b`：`line-height` 1.2→1.08，`margin-top` 1px→0；字号 11px 不变。

## 验收

- 4 周 / 8 周 / 季度下每块宽 48px、每行 6 个、所有泳道同一周纵向对齐，无溢出、无错位。
- 块高由 33px 降到约 27px；日期与百分比仍直接可见。
- 浏览器 0 error；未写任何表格；正式环境不动。
