# Round 38 实现记录（归档格式保留）

- 日期：2026-12-22；测试部署 @119（正式未推仍 v9 @9）
- 改动文件：仅 `src/Archive.js`（213 → 约 330 行，`writeClosedRow_` 约 60 行，全部函数 ≤120 行）。
- **重写 `writeClosedRow_`**：
  - 新增 `ARCHIVE_STYLE_DEFAULTS`（背景 `#FFFFFF`、对齐、边框 `#000000`）；
  - `readSourceRowFormats_` 一次读源行 7 组格式（富文本/背景/文字样式/数字格式/水平/垂直对齐/换行），对齐经 `safeHAlign_`/`safeVAlign_` 归一化；
  - `readPrevDoneFormat_` 取 Closed OP 最后一条数据行完成日期列的背景/文字样式/对齐/换行作模板（无数据行退回默认值）；
  - 按 Closed OP 表头逐列映射：值 + 背景 + 文字样式 + 数字格式（Date 统一 `SHEET_DATE_NUMBER_FORMAT`）+ 对齐 + 换行；
  - 一次 `setValues` → `setBackgrounds` → `setTextStyles` → `setNumberFormats` → `setHorizontalAlignments` → `setVerticalAlignments` → `setWrapStrategies` → `setBorder(true,true,true,true,true,false,'#000000',SOLID)`；
  - `richNeedsCopy_` 判断富文本是否需要逐格还原（含链接或多段样式），仅对字符串单元格 `setRichTextValue`，避免把数字/日期变成文本。
- 静态检查 `checked 80 bad 0`、`index include count: 44`；线上克隆对比仅 `Archive.js` 1 个文件差异 → `clasp push` → v119 → 测试部署 `-V 119`；回读线上 `Archive.js` 哈希与本地一致。
- 测试数据准备（通过 Sheets MCP，仅测试副本）：插入 OP List 第 112 行（继承第 111 行格式）写入 `[TEST]` 99001（Status 3.待开发、Owner William、Tech Owner Luke、人天 2、日期齐备），并自定义格式：C112 加粗红字 #C00000 + 背景 #D9EAD3 + WRAP；E112 背景 #FFE599 + CENTER；K112 加粗蓝字 #1155CC；L112 背景 #FFF2CC + RIGHT + 数字格式 `0.0`；Q112 WRAP。
- 触发归档：在 v119 测试页内调用 `callServer('apiUpdateField', 99001, 'STATUS', '3.待开发', '6.已完成', '[TEST] R38 格式保留验证')` → 返回 `{archived:true,...}`（与页面保存/批量处理终态走同一 `archiveRow_ → writeClosedRow_`）。
- 清理：删除 Closed OP 第 491 行；删除测试辅助表格「变更日志」第 443–445 行（99001 的 Status/归档/完成日期 3 条）。
