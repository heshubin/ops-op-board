# Round 21 计划（泳道负载块宽度继续收缩到 40px）

- 日期：2026-12-19
- 触发：主人反馈 v76 块仍偏宽（附两张截图），要求「在保障对齐的情况下，宽度继续收缩，要紧凑」。
- 范围：只改 `src/css_admin.html` 泳道负载块固定宽度；不改 JS、负载计算、点击明细、Hover 文案、数据。

## 改动点

1. `.grp .lane-load`：`grid-template-columns: repeat(auto-fill, 40px)`（原 48px），`gap` 仍 3px、`justify-content: start`。
2. `.ld`：`width: 40px`（原 48px）；`padding: 1.5px 2px`、`border-radius: 6px`、字号 9.5/11px 不变。

## 验收

- 块宽统一 40px，容器 330px 下 auto-fill 每行 7 个，所有泳道同一周纵向对齐，无溢出、无错位。
- 最宽文字「12/29」「120%」不被裁切（已量得 24.2px / 25.9px，块内可用宽 34px）。
- 4 周视图 7 周单行；8 周 7+1；季度 12 周 7+5；浏览器 0 error；不写表格；正式环境不动。
