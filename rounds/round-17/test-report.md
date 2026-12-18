# Round 17 测试报告（Gemini 网页版走查 + 视觉精修）

- 日期：2026-12-19
- 测试项目：**v73**（固定部署 @73）
- 正式环境：未推，仍 v7 / @7
- 数据安全：只改前端展示/CSS/展示类；未动后端、权限、写回、拖拽；未写任何表格。

## 静态检查

- `node check-ops-p1.js` → `checked 70 bad 0`、`index include count: 32`。
- 回读测试项目 77 文件与本地一致（`clasp push` 虽报 already up to date，实际拉回哈希一致）。

## 浏览器实测（共用 playwright，1440×900，v73）

| 检查项 | 结果 |
|---|---|
| 页面加载/控制台 | 4 个视图切换后 `.error` 均为 0，控制台 0 errors |
| 空列编号直立 | `.kcol.is-empty .rail-num` computed `webkitTextCombine = horizontal`，rect `16×12`（横排直立） |
| 风险表宽度 | 普通风险表 4 张 `scrollWidth 648 == clientWidth 648`；超载表 648/648；数据表 1343/1343，无横向溢出 |
| 风险表头 | 所有 `th` `scrollWidth <= clientWidth + 1` → `headerOverlap: false` |
| 风险说明列 | 190px，文本 `getClientRects()` 单行 `[177]`，无「日」孤字换行 |
| 截图目视 | `kanban-check.png`（竖排「1.需求中」「2.待确认」编号正立，彩色空列层次良好）、`risk-final.png`（表头不重叠、说明单行、超载卡对齐）已逐张 Read 查看 |
| 数据基线 | `displayed 16 / requirements 104 / closedDisplayed 2` 未变；未触表格 |

## 待验收

- 测试入口：`https://script.google.com/a/macros/yamibuy.com/s/AKfycbxedk4Dl0KtwjfggtngjBr1E7lhkPPLC6-cpOYitJoMGZID91yxJtu8vuk_olkuAiKV-A/exec?v=73`
- 本轮为视觉精修，未做角色切换/拖拽/保存回归（逻辑未改）；如需我继续按 Gemini 建议微调时间轴周卡片警示色等可继续。
