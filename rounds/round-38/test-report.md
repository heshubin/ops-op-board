# Round 38 测试报告（测试部署 @119）

- 日期：2026-12-22；环境：测试部署 `.../exec?v=119`，仅测试副本与测试辅助表格；未动正式表、未发邮件、未保存/清空例会基线。
- **测试前备份（Google Drive 副本）**：
  - 测试副本 `1Twq8bEj46pY0LqWy3HmPQ868D1vgE9GoLUFlN8TUlM4` → `16UCXw8gzgYFgMujmKQDMP0bYCJHygAr-jiT3rKeJTN0`（`[TEST-BACKUP-20261222] Ops Project List - Board 测试副本`）
  - 测试辅助表格 `1j2wSJ-TrIAzYgP4TG2TPue6zvESc2e0wpDuf1yOIPaU` → `1xSPKR0PmDfG_i-TbGUhbWoN3L5f0EVIMS2QNGa5ptIE`（`[TEST-BACKUP-20261222] Ops Board 数据（测试）`）
- 测试前基线：OP List 最后数据行 111；Closed OP 最后数据行 490；变更日志最后一行 442；编号计数器 6652。

## 1. 用例（真实归档路径）

- 在 OP List 插入 1 行（行 112，继承行 111 格式），写入 `[TEST] 99001`（Status 3.待开发、Owner William、Tech Owner Luke、人天 2、添加日期 12/22/2026、确认截止 12/26/2026、计划开始 12/23/2026、预计发布 12/25/2026、Comment `[TEST] 格式保留验证`）。
- 额外设置可辨识格式：C112 加粗红字 `#C00000` + 背景 `#D9EAD3` + 左对齐 + WRAP；E112 背景 `#FFE599` + 居中；K112 加粗蓝字 `#1155CC`；L112 背景 `#FFF2CC` + 右对齐 + 数字格式 `0.0`；Q112 WRAP。
- 在 v119 测试页调用 `apiUpdateField(99001,'STATUS','3.待开发','6.已完成',...)` → 返回 `archived:true`。归档后 OP List 行 111 回到末行（测试行已删），Closed OP 追加到行 491。

## 2. 归档值映射（Closed OP 第 491 行）

`99001 | Tech | [TEST] Round38 归档格式保留 | 80 | William | OP-99990001 | 6.已完成 | 12/22/2026 | (空) | Luke | 2.0 | 12/25/2026 | [TEST] 格式保留验证 | 12/22/2026(完成日期) | 12/26/2026 | 12/23/2026`
- 按表头映射正确（OP List 的 预计发布→Closed L、Comment→M、确认截止→O、计划开始→P、10/13 Exp→R 等）；完成日期 = 当天 12/22/2026；人天按源数字格式显示 `2.0`。

## 3. 格式保留（readCellFormat 核对 Closed OP 第 491 行）

| 列 | 源格式（OP List 第 112 行） | 归档后（Closed OP 第 491 行） | 结果 |
|---|---|---|---|
| A–R 全行 | 行 111 继承 | 每个单元格 `borders` = 上/下/左/右 SOLID `#000000` | 通过 |
| C（Project Name） | 加粗、`#C00000`、背景 `#D9EAD3`、LEFT、WRAP、arial 10 BOTTOM | 完全一致 | 通过 |
| E（Product Manager） | 背景 `#FFE599`、CENTER、OVERFLOW | 完全一致 | 通过 |
| F（OP No.） | 蓝字 `#1155CC` 下划线 | 蓝字 `#1155CC` 下划线 + 边框 | 通过 |
| J（Tech Owner） | 加粗、`#1155CC` | 加粗、`#1155CC` + 边框 | 通过 |
| K（人天） | 背景 `#FFF2CC`、RIGHT、数字格式 `0.0` | 背景 `#FFF2CC`、RIGHT、数字格式 `0.0` | 通过 |
| L（预计发布） | 日期、背景 `#FFF2CC`、RIGHT、`M/d/yyyy` | 日期、背景 `#FFF2CC`、RIGHT、`M/d/yyyy` | 通过 |
| M（Comment） | LEFT、WRAP | LEFT、WRAP + 边框 | 通过 |
| N（完成日期） | —（Closed OP 独有） | 取上一条数据行同列模板（arial 10、白底、LEFT、BOTTOM、OVERFLOW）+ `M/d/yyyy` + 边框 | 通过 |
| H/I/O/P/Q | 日期、RIGHT、`M/d/yyyy` 等 | 一致 | 通过 |

结论：旧实现丢失的背景、边框、对齐、换行、文字样式/颜色、数字格式、富文本下划线/颜色全部恢复。

## 4. 清理与基线核对

- 删除 Closed OP 第 491 行；删除测试辅助表格「变更日志」第 443–445 行（99001 的 Status / 归档 / 完成日期）。
- 核对：OP List 最后数据行 111、Closed OP 最后数据行 490、变更日志最后一行 442，与基线一致；Closed OP 透视表 `T1:X5` 与备份完全一致；配置页人员表 A1:I15 与备份完全一致；编号计数器仍 6652（测试行用手写编号，未消耗计数器）。
- Console：仅 google CSP 资源 502（`csp.withgoogle.com` 外部资源，非看板代码）；无其他报错。
- 静态检查 `checked 80 bad 0`；线上克隆对比仅 `Archive.js` 差异；v119 线上回读 `Archive.js` 哈希与本地一致。
