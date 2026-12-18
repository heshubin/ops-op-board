# Round 14 计划（状态看板拖动反馈修复）

- 日期：2026-12-19
- 反馈：主人指出「有个点改动时有退步，上一版在状态看板中的拖动时的抖动效果更好看」。
- 范围：只修状态看板拖动过程的视觉反馈，不改拖拽逻辑、保存逻辑、权限与数据。

## 分析

1. **目标列高亮变灰/闪烁**：P2 把 `.kcol` 底色从状态色浅底（`--col-bg`，rgba）改为纯冷灰 `--surface-2`，但 `--col-active` 仍是半透明 `rgba(color, .12/.24)`。拖过目标列时，背景从实色 `#f9fafb` 切到半透明色，透出画布底，视觉上反而变淡、发灰、像闪烁；上一版「浅状态底 → 更深状态底」过渡更顺、更饱满。
2. **拖动卡片倾斜浮起效果被 hover 覆盖**：`.kcard.drag-ghost` 在 `css_dialogs.html`（0,2,0 优先级），被 `css_brand.html` 最后的 `.kcard:hover` / `css_main` 的 `.kcol .kcard:hover`（0,3,0）覆盖，拖动时 hover 命中会变成 `translateY(-1px)` 而丢失 `rotate(1deg)` 的微倾角「抖动」感；且 P2 去掉卡片左侧状态粗边后，ghost 的状态色识别也丢了。

## 修复方案

1. `js_kanban.html`：新增 `hexTint_(hex, ratio)`（状态色按比例混白，返回不透明 `#rrggbb`）；`applyStatusColor_` 的 `--col-active` 改为不透明浅色（非空列 14%、空列 22%），目标列高亮饱满、无透明闪烁。
2. `css_main.html`：新增高优先级规则 `.kcol .kcard.drag-ghost` 与 `.kcol .kcard.drag-ghost:hover`：`opacity:.62`、`background: var(--blue-soft)`、`border-color: var(--blue-border)`、`transform: rotate(1.2deg) translateY(-1px)`、`transition:none`、`box-shadow: var(--shadow-md), inset 3px 0 0 var(--col-color, var(--blue))`——确保拖动卡片微倾角浮起始终生效，并补回状态色左侧细条。
