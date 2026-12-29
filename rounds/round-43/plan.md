# Round 43 计划：表格新增需求自动补编号与看板兜底

- 日期：2026-12-29
- 背景：主人反馈在 Google 表格里新增需求时，A 列编号要人工填写、容易填错；看板新增能自动发号，希望表格新增也自动编号。
- 目标：编号统一由脚本生成，用户在表格里只填需求内容、A 列留空；表格编辑/结构变更/快照重建/看板刷新都能自动补号，不覆盖人工已填的非空编号。

## 现状根因

1. `Triggers.js` 的 `handleOpListEdit_` 只在编辑触碰 `Project Name` 或 `Status` 列时调用 `assignMissingNumbers_`；只填 OP No./Priority、粘贴或多格编辑时不会补号。
2. `Snapshot.js` 的 `onSourceChange` 只标记快照过时，不补号；行插入/删除/排序等结构变更没有补号兜底。
3. `Numbering.js` 的 `assignMissingNumbers_` 只补「有 Project Name 且 A 列为空」的行；人工填错、复制行带来的非空编号不会被覆盖（沿用既有规则）。
4. 无编号条目在看板仍受 `canDragItem_` 限制无法拖动/编辑。

## 本轮范围（代码优先，正式表提示/保护待确认）

1. `Triggers.js`：OP List 任意编辑后都调用 `assignMissingNumbers_`；补出新号时触发 Adhoc 扫描；新增 `numberRowsAfterStructureChange_(e)` 处理 `INSERT_ROW`/`REMOVE_ROW`/`SORT` 结构变更补号。
2. `Snapshot.js`：`onSourceChange` 调用结构变更补号；`snapshotTick` 重建快照前补号作为兜底（不依赖用户编辑）。
3. `BoardData.js`：管理员/技术在 `fresh` 刷新或显示全部时补号；业务角色只读不写。
4. `Numbering.js`：新增 `assignMissingNumbersSafely_` 兜底包装，失败只记执行日志、不阻断快照或结构变更主流程。
5. `Constants.js`：新增 `AUTO_NUMBER_CHANGE_TYPES`。
6. 不改正式表；正式表 A 列加自动编号提示/保护需先备份并征得主人确认。

## 不做

- 不把 A 列改成表格公式（A 列兼做分区标题，且编号需跨 OP List/Closed OP/看板共用单调计数器）。
- 不覆盖非空的已填编号；历史错填编号需确认后再清理。
- 不改前端拖拽/详情权限限制，编号补齐后自然恢复可操作。

## 验证计划

- 静态检查 `check-ops-p1.js`（预期 `checked 80 bad 0`、`include_` 44）。
- Node VM 单元测试：任意列编辑补号、补号触发 Adhoc 扫描、Status 仍触发归档/移动、onChange 仅结构变更补号、看板刷新按角色补号。
- 测试环境：备份两表 → 部署测试 v126 → 在测试 `OP List` 第 112 行写 `[TEST] R43 自动编号测试`（A 列留空）→ 等定时快照重建自动补号并核对计数器/变更日志 → 清理测试行、日志行并恢复计数器 → 与备份核对。
