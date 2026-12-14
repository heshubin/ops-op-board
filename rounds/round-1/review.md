# Round 1 审查（本轮修改）

- 审查时间：2026-12-15
- 审查对象：本轮对 `src/` 的全部改动（相对 v26 的 HEAD），共 6 个文件
  - `src/js_header_mark.html`：+30 / −1（K1 修复）
  - `src/js_week_grid.html`：+21 / −5（抽出 `axisLabelDay`）
  - `src/Load.js`：+1 / −1（注释补「、parts」，与线上一致）
  - `src/WorkCalendar.js`：+1 / −1（注释改「才算上班」，与线上一致）
  - `src/MailAuthTest.js`：删除（−27）
  - `handover/01-看板功能说明.md`：代码结构表删掉 MailAuthTest 一行
- 审查人：看板开发（Trae）
- 依据：`rounds/round-1/plan.md`（主人已确认）、设计文档 D1–D28、`handover/01` 第 11 节易踩坑、项目规则里的编码约束

## 结论

**通过。** 改动只做三件事：修 K1、把两句注释对齐线上、删掉没有引用的测试文件。没有触碰任何服务端逻辑、权限、写表路径、CSS；K1 的修复方式与设计一致（按点中的日期标签算日期），v27 上实测通过（`test-report.md` 第 2.1 节）。

## 逐项检查

| 检查项 | 结果 | 说明 |
|---|---|---|
| 功能正确性（K1） | ✓ | 点在文字上 → 12/13、12/20；点标签框空白 → 仍按格子算；点月份标签 / 格子里空白 → 走原来的 `props.time`，行为同 v26 |
| 回归（不勾「显示全部日期」） | ✓ | 12 个日期表头点击结果与 v26 一致（12/8–12/22） |
| 回归（8 周刻度） | ✓ | 标签只写数字时 15/17/19/22 都对 |
| 回归（权限） | ✓ | `onHeaderClick` 仍先判 `props.what === 'axis'`、`can(EDIT_CALENDAR)`、`TL.suppressClickUntil`；非管理员点表头不弹菜单 |
| 回归（右键表头 / 页头「日历」） | ✓ | 右键路径没改，实测仍打开「工作日历」；页头按钮未改 |
| 表头外观零变化 | ✓ | `minorLabel` / `writeAxisLabel` 的显示逻辑未改；`restoreAxisLabelMarkup` 只是把换算抽成函数，输出同 v26 |
| 交互规则「先本地更新再保存」 | ✓ | 本轮没有新增写操作 |
| 数据安全 | ✓ | 没有新增任何表格读写；正式表 ID 仍只出现在 `Constants.js` 的拦截常量里 |
| 权限校验 | ✓ | 没有新增或改动接口 |
| 密钥 / token / 密码 | ✓ | diff 里只有代码和注释，无凭证 |
| 函数 ≤120 行 | ✓ | `clickedAxisDay` 5 行、`insideLabelText` 5 行、`axisLabelDay` 9 行、`onHeaderClick` 13 行 |
| 文件 ≤800 行 | ✓ | `js_header_mark.html` 356 行、`js_week_grid.html` 247 行 |
| 魔法数字 | ✓ | 复用 `AXIS_PROBE_PX`、新增 `AXIS_LABEL_X` 正则常量（`js_week_grid.html:41` 附近），没有裸数字 |
| 中文注释 / `@author` | ✓ | 新函数都有中文说明，文件头补了 K1 的由来 |
| 函数命名 / 复用 | ✓ | 「标签 x → 日期」只写了一份（`axisLabelDay`），表头重画和点击判断共用，没有复制粘贴 |
| 删除 MailAuthTest.js 的引用完整性 | ✓ | 全 `src/` 搜 `authorizeMailTest`、`AUTH_TEST_MAIL` 无残留；`handover/01` 的代码结构表已同步删掉 |
| 与线上的一致性 | ✓ | 两句注释按线上改回后，本地 76 个文件与线上逐字一致（见 `impl-log.md` 第 4 节） |

## 风险与已知取舍

1. **点在标签框空白处仍按格子算**：`insideLabelText` 用 `Range` 量的是文字矩形，点标签框右侧空白（实际压着周一格子）打开周一的菜单。这是有意为之——那一块视觉上就是周一格，且 v26 也是这个行为。
2. **`Range.getBoundingClientRect`** 在现代浏览器都支持；Apps Script 只服务 Chrome/Edge，无兼容风险。
3. **删除 `MailAuthTest.js` 后没有「手动运行弹授权」的入口**：主人已同意（plan 5.4），以后新增 OAuth 权限时临时加一个同类函数。
4. **本轮未修的非阻塞项**（v26 审查 R2-1～R2-7、本轮实测的 R1-1～R1-4）统一留到 Round 2，理由见 `plan.md` 5.3；本轮只做 K1，避免发布和回归同时变复杂。
