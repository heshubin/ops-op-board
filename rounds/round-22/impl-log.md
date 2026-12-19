# Round 22 实现记录（窄条块文字直接溢出显示，去掉白色附加块）

- 日期：2026-12-19
- 测试部署：@77 → **@78**
- 正式环境：未推，仍 v7 / @7

## 改动

1. `src/css_main.html`
   - `.vis-item.vis-range .it > .bar-out` 删除白底（`background: var(--surface)`）、边框、阴影、圆角、`padding: 1px 5px`；改为 `left: 0; padding: 0; color: inherit;` 直接显示文字，仍 `width: max-content; max-width: 170px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; pointer-events: none; z-index: 4;`。
   - `.it.out-left > .bar-out` 从 `left: auto; right: calc(100% + 6px)` 改为 `left: auto; right: 0`（从条块右侧向左溢出）。
2. `src/js_timeline.html`
   - 常量：`OUT_LABEL_GAP_PX`（6）删除，新增 `OUT_LABEL_MAX_PX = 170`。
   - `placeOutLabels_` 去掉 `obstacles` 邻近条块避让；按面板左右可用宽度取较大一侧决定 `out-right` / `out-left`，并内联 `maxWidth = floor(min(剩余空间, 170))`，保证不超出可视面板、最长 170px 省略。
3. `src/js_timeline_items.html`：更新 `.bar-out` 注释。
4. 未改内部文字显示档位 `barTextFit`、`outLabelNeeded_`、拖动/点击/卡片/负载等任何逻辑。

## 发布

- `clasp push`（Pushed 77 files）→ `clasp version "v78: 窄条块直接显示文字并允许溢出、去掉白色附加块"` → `clasp deploy -i <测试部署> -V 78`。
