# Round 19 实现记录（泳道负载紧凑等宽块）

- 日期：2026-12-19
- 测试部署：@74 → **@75**
- 正式环境：未推，仍 v7 / @7

## 改动

1. `src/css_admin.html`
   - `.grp .lane-load`：`grid-template-columns: repeat(auto-fill, 48px); gap: 4px; justify-content: start; width: 100%; margin-top: 6px;`，固定块宽、左对齐、每行最多 6 个，不再用 `1fr` 把块拉宽。
   - `.ld`：`box-sizing: border-box; width: 48px; padding: 3px 2px; border-radius: 6px;`，保持两行居中。
   - 日期 `.ld small`：`9.5px`、400、`line-height: 1.15`、`opacity: .78`、等宽数字；百分比 `.ld b`：`11px`、600、`line-height: 1.2; margin-top: 1px`、等宽数字。
   - 删除上一轮 `.lane-load.is-compact` 与季度分支样式；颜色语义（绿/黄/红/灰 Token、天数 navy）不变；`has-squeeze` ⚠ 仍绝对定位右上角。
2. `src/js_admin_load.html` `laneLabel`
   - 去掉按周数计算列数与 `is-compact` 的逻辑，直接固定生成 `div.lane-load` + 每周 `loadChip`；点击、Tooltip、计算逻辑未动。
