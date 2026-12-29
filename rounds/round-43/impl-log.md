# Round 43 实现记录

## 代码改动

| 文件 | 改动 |
|---|---|
| `src/Constants.js` | 新增 `AUTO_NUMBER_CHANGE_TYPES = ['INSERT_ROW', 'REMOVE_ROW', 'SORT']` |
| `src/Numbering.js` | 新增 `assignMissingNumbersSafely_(opts, context)`：调用 `assignMissingNumbers_`，异常只 `console.error` 并返回 `null` |
| `src/Triggers.js` | `handleOpListEdit_` 任意编辑后都调用 `assignMissingNumbers_`（不再限名称/状态列）；补出新号时也调用 `scanAdhocSafely_`；新增 `numberRowsAfterStructureChange_(e)` |
| `src/Snapshot.js` | `onSourceChange` 在标记快照过时后调用 `numberRowsAfterStructureChange_(e)`；`snapshotTick` 重建快照前调用 `assignMissingNumbersSafely_`，并在日志里带 `numbered` 数量 |
| `src/BoardData.js` | `buildBoardData_` 对管理员/技术且 `fresh` 或管理员 `showAll` 时，先调用 `assignMissingNumbersSafely_` 再读表；业务刷新不写表 |
| `rounds/round-43/scripts/test_auto_number_flow.js` | Node VM 单元测试 5 个场景 |

## 关键逻辑

- `handleOpListEdit_`：先 `logSheetEdit_`，再无条件 `assignMissingNumbers_`（保证改状态行先有编号），触碰 Status 时 `applyStatusEdits_`，最后在名称/状态被编辑或本次补出新号时 `scanAdhocSafely_`。
- `onSourceChange`：只对 `INSERT_ROW`/`REMOVE_ROW`/`SORT` 调用补号，格式变更不触发；失败不阻断 `markSnapshotDirty_`。
- `snapshotTick`：重建前补号，补号内部会标记快照 dirty，但 `buildSnapshot_` 在其后读取开始时间，不会造成“永远过期”。
- `buildBoardData_`：管理员/技术 `fresh` 刷新即补号；业务角色即使 `fresh` 也不写表。
- 仍沿用 `assignMissingNumbers_` 的过滤条件：`Project Name` 非空且 `numberText === ''`；A 列非空不覆盖，编号计数器只增不减并记 `LOG_REASONS.AUTO_NUMBER`。

## 数据与备份

- 测试前备份（Google Drive 副本）：
  - 测试副本：`1TcEbyEUURgKzhxMQbwvTaTTxtHErohNuNp0JiMMmEoI`（R43 backup before test - 测试副本）
  - 测试辅助表格：`1f3tfv5-KRmK5EVkQh792ysB8-CYsefBofsf9hsfLDyE`（R43 backup before test - 测试辅助表格）
- 测试写入：`OP List` 第 112 行 `A112:G112` = `["", "Picking", "[TEST] R43 自动编号测试", "", "William", "", "2.待确认"]`。
- 测试清理：清空 `A112:U112`、清空 `变更日志!A447:H447`、配置 `J8`（编号计数器）从 6653 恢复为 6652。

## 部署

- 克隆测试项目线上代码与本地对比：仅本轮 5 个源码文件差异，无线上独有文件。
- `clasp push --force` → `clasp version "v126: Round 43 表格编辑/结构变更自动补编号与看板刷新兜底"` → 测试部署 `AKfycbxedk4...kuAiKV-A` 更新到 **@126**。
- 正式项目未推送、未发布；正式表未改动。
