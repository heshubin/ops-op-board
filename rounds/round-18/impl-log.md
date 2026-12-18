# Round 18 实现记录（泳道负载恢复日期+百分比）

- 日期：2026-12-19
- 测试部署：@73 → **@74**
- 正式环境：未推，仍 v7 / @7

## 改动

1. `src/js_admin_load.html` `laneLabel`
   - 去掉 `weeks.length > 5 ? ' is-dense'` 的纯热力条分支。
   - 新增等宽网格列数：`count <= 5 ? count : (count <= 8 ? 4 : 5)`，通过内联 CSS 变量 `--load-cols` 传给 CSS；`count >= 9` 加 `is-compact` 类收紧字号与内边距，但日期+百分比仍全部显示。
   - `loadChip`、`loadTitle`、`openLoadDetail`、点击/取消冒泡全部未改。
2. `src/css_admin.html` 泳道负载样式
   - `.grp .lane-load` 由 `flex nowrap + overflow hidden` 改为 `display: grid; grid-template-columns: repeat(var(--load-cols, 5), minmax(0, 1fr)); gap: 3px; margin-top: 6px; width: 100%;`。
   - `.ld` 固定等宽列内圆角块：`padding: 2px 1px; border-radius: 5px; border: 1px solid var(--line); line-height: 1.15; text-align: center; position: relative;`。
   - 日期 `.ld small` 9.5px、灰色、等宽数字；百分比 `.ld b` 10.5px 600 等宽数字，均 `white-space: nowrap`。
   - 语义色用 Token：正常 `--success-bg/--success-border/--success-text`、偏满 `--warning-*`、过载 `--danger-*`、0% 灰 `--surface-2/--border/--text-muted`、天数 `--navy`。
   - `has-squeeze` 的 ⚠ 改绝对定位右上角，不参与撑高；hover 保留 `--blue-border` 光圈。
   - 删除 `.lane-load.is-dense` 隐藏文字与 8px 热力条样式；新增 `.lane-load.is-compact`（gap 2px、padding 1.5px 1px、日期 9px、百分比 9.5px）。
