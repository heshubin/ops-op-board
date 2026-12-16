# Round 7 实现记录

## 代码改动

- `src/js_timeline_items.html`
  - `rangeContent` 给 `.it` 增加角色类名 `role-<role>`。
  - SEG / CHILD 条块追加隐藏的 `.bar-out` 外侧标签；新增 `barOutText(item, data)`：SEG 写 `OP 号 + 需求名`（无 OP 号时只写需求名），CHILD 写 `人员 + 投入天数`。
- `src/js_timeline.html`
  - 新增常量 `OUT_LABEL_GAP_PX = 6`、`OUT_LABEL_EDGE_PAD_PX = 2`。
  - `updateEdges` 读阶段返回 `box`、`outNeeded`（`outLabelNeeded_` 判断：SEG/CHILD 整段隐藏或只剩 pill，或 CHILD 的 `人员 + 投入天数` 自然宽度放不下）；写阶段清理旧 `show-out/out-right/out-left/out-label`，并对未伸出可视范围的条块调用 `placeOutLabels_`。
  - `placeOutLabels_`：优先放右侧，右侧超出可视区或与其他 `.vis-item` 重叠时改左侧，两侧都不行不显示。
- `src/css_main.html`
  - `.vis-item.vis-range .it` 加 `position: relative`。
  - `.bar-out`：浅色小卡片，`visibility:hidden` 默认隐藏，最大 170px，绝对定位，`pointer-events:none`。
  - `.it.out-left > .bar-out` 改放左侧；`.out-label > .vis-item-overflow` 允许溢出显示；`.show-out` 时隐藏内部文字并显示外侧标签；`text-off`/`pill-only` 的隐藏选择器排除 `.bar-out`。

## 发布版本

- 测试项目：`v47: 窄条块外侧可读标签`，部署「Ops Board 测试」@47（脚本版本列表里 47/48 两条同说明，测试部署指向 @47）。
- 正式项目：`v3: 窄条块外侧可读标签`，部署「Ops Board 正式」@3。
