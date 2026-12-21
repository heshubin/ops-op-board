# Round 38 计划：归档到 Closed OP 保留源行格式（批量处理终态）

- 日期：2026-12-22；测试部署 @119；正式未推（仍 v9 @9）
- 主人反馈：看板批量处理终态，数据转移到 Closed OP 了，但格式没有了。

## 根因

- 归档写 Closed OP 统一走 `src/Archive.js` 的 `writeClosedRow_`（单条改状态归档与批量处理终态都调用 `archiveRow_`）。
- 旧实现只做了三件事：`setValues` 写纯值、日期列 `setNumberFormat('M/d/yyyy')`、F 列复制富文本；其余格式全部丢失：
  - 背景色（OP List 排期列黄色 `#FFF2CC` 等）、整行黑色边框、水平/垂直对齐、换行策略、字体/字号/加粗/斜体/删除线/文字色、非日期列数字格式、其他列的富文本（链接/局部样式）都没有搬过去。
- 实测对比：测试表 OP List 第 6 行有边框/背景/对齐/换行/文字样式；历史 Closed OP 第 482 行有完整边框/背景/对齐/换行/删除线；旧代码归档出的 Closed OP 第 490 行只有 H/L/N/O 四个日期格式与 F 文字色，无边框无背景无对齐。

## 方案

在 `writeClosedRow_` 中按**表头映射**把 OP List 源行每个字段的格式随值一起搬到 Closed OP：

1. 读源行整行格式数组（一次 Range 读 6 项）：背景 `getBackgrounds`、文字样式 `getTextStyles`、数字格式 `getNumberFormats`、水平/垂直对齐、换行 `getWrapStrategies`、富文本 `getRichTextValues`。
2. 按 Closed OP 表头映射构建目标行数组；日期值统一 `M/d/yyyy`；完成日期（Closed OP 独有）取上一条数据行同列格式做模板，保证与相邻行一致。
3. 一次 `setValues` + 批量写回背景/文字样式/数字格式/对齐/换行，并给整行补 `#000000` 实线边框（与 Closed OP 现有数据行一致）。
4. 富文本按需逐格还原：含超链接或一格多段样式（`richNeedsCopy_`）时 `setRichTextValue`，普通单段文字已由 `setTextStyles` 覆盖。
5. 对齐值归一化（`safeHAlign_` / `safeVAlign_`），避免 `general` 等值被 setter 拒绝；常量收敛到 `ARCHIVE_STYLE_DEFAULTS`。
