# Round 9 实现记录

- 日期：2026-12-18
- 作者：William.He
- 改动文件：`src/js_kanban.html`、`src/css_main.html`、`src/ConstantsUi.js`

## 1. 修复窄空列无法接收拖入

- `src/css_main.html`：
  - `.kcol.is-empty h3` 去掉 `height: 100%`（改为 `height: auto`），不再把拖拽容器挤出可视区域；
  - `.kcol .klist { flex: 1 }` 保留，空列 `.klist` 撑满列剩余高度，并改为 `flex-direction: column; justify-content: flex-start; padding-top: 12px`，让拖拽提示贴在列头下方、首屏可见；
  - `.kcol.is-empty .empty` 从 `display: none` 改为 `display: block`，竖排显示「拖入改状态」，`pointer-events: none` 不挡拖拽命中；`min-height: 120px`。
- `src/ConstantsUi.js`：新增 `KANBAN_DROP_HINT: '拖入改状态'`。
- `src/js_kanban.html`：空列占位文字改为 `T.KANBAN_DROP_HINT`；空列宽度常量 `KANBAN_COL_EMPTY` 54px → 58px。

## 2. 状态列配色与区域边界

- `src/js_kanban.html`：
  - 新增 `applyStatusColor_(column, color, empty)`：写入 `--col-color`、`--col-bg`（空列 0.14 / 满列 0.055）、`--col-border`（空列 0.4 / 满列 0.28）、`--col-soft`；
  - 新增 `hexToRgba_(hex, alpha)`：`#rrggbb` 转 rgba，颜色缺失回退灰色；
  - `renderKanban` 每列调用 `applyStatusColor_`，列头文字与边框仍用状态色。
- `src/css_main.html`：
  - `.kcol`：背景 `var(--col-bg)`、边框 `1px var(--col-border)`、顶部 `3px solid var(--col-color)`、圆角 12；
  - `.kcol h3`：底边 2px 状态色；计数徽标用状态色文字 + 白色底 + 状态色浅边框；
  - `.kcol.is-empty`：状态色浅底 + 更明显边框，内部 `.klist` 虚线拖拽区（`1.5px dashed` + 半透明白底），hover 高亮边框与底色；
  - `.kanban` 列间距 10 → 12px；保留 `prefers-reduced-motion` 处理。

## 3. 版本

- 测试：`v52`（拖拽修复 + 配色）→ `v53`（空列「拖入改状态」提示上移到列头下方）；测试部署 @53。
- 正式：`v5`；正式部署 @5；「PD 看板 应用」@1 未动。
- 本地语法检查 `bad=0`。
