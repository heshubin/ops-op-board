# FEAT-005 验收记录：工作日历、负载、延期、铃铛、汇总邮件

- 作者：William.He（执行：Kiro，workflow wf_6b87dab7b80d874f）
- 时间：2026-12-01 12:40–15:00（中国时间）
- 环境：测试副本 1Twq8bEj46pY0LqWy3HmPQ868D1vgE9GoLUFlN8TUlM4；辅助表格 1j2wSJ-TrIAzYgP4TG2TPue6zvESc2e0wpDuf1yOIPaU；Apps Script 1T__5Fh_…8IWFd_SC。正式表没有读写。
- 部署：「Ops Board 测试」AKfycbxedk4…kuAiKV-A 更新到**版本 9**（版本 8 是功能，9 加了 MailAuthTest）。原部署「PD 看板 应用」没动。
- 截图：`verification/FEAT-005/`，下面列出的每张都用 read_file 打开看过。

## 新增和修改的文件（src/ 与线上一致）

| 文件 | 内容 |
|---|---|
| ConstantsP4.js、ConstantsUiAdmin.js | 日历、负载、延期、提醒、邮件的常量和前端文字 |
| WorkCalendar.js（改） | `setCalendar_`、`isWorkday_`（默认 → 全员例外 → 个人例外）、`availableDays_`；顺延、逾期、推算都改用它 |
| CalendarData.js | 读写工作日历页、`apiSaveCalendar`（添加一段日期、删除一天）、给看板的斜纹 / 上班列 / 待定数据 |
| Load.js | 每人每周负载、80% / 100% 级别、Adhoc 先占预留、被挤后需求、固定产能 / 临时投入汇总 |
| Delay.js | 确认逾期按差额顺延（脚本属性 `delay.<编号>`）、明细同步移动、最终天数日志、管理员修改 `apiSaveDelay`、看板延期标注 |
| Reminders.js | 提醒页读写、条件签名去重、Adhoc 新编号扫描、Waiting Pool 排进周期扫描、`apiListReminders`、`apiResolveReminder` |
| Mail.js | 邮件设置、同一时段只发一次、白名单收件人、`digestTick`、`apiGetSettings`、`apiSaveSettings` |
| MaintenanceP4.js、MailAuthTest.js | `debugLoad`、`debugCalendar`、`debugDelay`、`runDailyJobNow`、`runDigestNow(force)`、`authorizeMailTest` |
| Triggers.js、Maintenance.js、BoardData.js、WebApp.js | dailyJob 加顺延和提醒扫描；onSourceEdit 加 Adhoc 实时扫描；installTriggers 加每小时 digestTick；看板数据带 load、calendar、reminders |
| css_admin.html、js_admin_calendar.html、js_admin_load.html、js_admin_panels.html、index.html | 前端：斜纹、上班列、「?」、泳道百分比、团队汇总、延期标签、铃铛、日历 / 延期 / 设置对话框 |

## 验收标准逐条

### 1. 工作日历五种类型，时间轴显示，可用天数按公式 —— 通过
- 工作日历页 6 行：12/22、12/23 放假；12/13（周日）调休上班；12/7（周一）Perry 加班；12/9 Luke 请假；2027-01-01 待定「等 HR 通知」。放假日如果落在周日周一会被跳过（按默认本来就休息），所以 12/22、12/23 选的是周二周三。
- `debugCalendar` 可用天数（周二起算）：全员 12/1 周 5；12/8 周 Perry 6（加班）、Luke 4（请假）、其他 5；12/15 周全员 6（周日调休上班）；12/22 周全员 3（放假 2 天）。和 5 + 加班 − 放假 − 请假 手算一致。
- 截图：`F5-calendar-01.png`（12/8 周：Perry 的 12/7 周一单独一列、12/13 周日「上班」列、12/22–23 灰色斜纹「放假」）、`F5-calendar-02.png`（12/22–23 斜纹；1/1 表头「五 1?」）。
- 单独一列的实现：`hiddenDatesFor` 按周生成时跳过有调休上班 / 加班的那天。

### 2. 负载和 20% 预留 —— 通过
测试数据：865（Chris，12/8–12/12，4.5 天）、866（Perry，7.2 天）、867（Adhoc，Nikki 12/15–12/19，3 天）、868（Nikki 2 天，P10）、860（Nikki 12/15–12/17，3 天）、869（James 12/8–12/11，4 天）、870（William 12/2–12/3，2 天）。

| 人 / 周 | 手算 | debugLoad | 级别 |
|---|---|---|---|
| Chris 12/8 | 4.5 ÷ 5 = 90% | 90% | 黄 |
| Perry 12/1 | debugLoad 排期 6 天 ÷ 5 = 120%（来自 841、657 等已有需求的按工作日平均分布，明细见 debugLoad 的 parts） | 120% | 红 |
| Jun 12/8 | 排期 7 天 ÷ 5 = 140% | 140% | 红 |
| Luke 12/8 | 5 ÷ 4（请假一天）= 125% | 125% | 红 |
| Nikki 12/15 | 3（Adhoc）+ 3（860）+ 2（868）= 8 ÷ 6（周日调休）= 133% | 133%，Adhoc 3 > 预留 1.2 | 红，挤出 868（P10） |

- 团队汇总（12/8 周）：固定产能 29.7 / 25 天（119%）；临时投入 4 天（James Wu）。William 的天数不进汇总。
- James 有排期时泳道出现并显示百分比；William 的泳道头只显示天数。
- 截图 `F5-load-01.png`（泳道头周百分比、红黄底色、团队汇总）、`F5-squeeze-01.png`（Nikki 12/15 周负载明细，红框「会被挤后的需求」P10 868）。

### 3. 确认逾期顺延和管理员修改 —— 通过
- 871 `[TEST] 确认逾期`：状态 2.待确认、确认截止 11/27、预计发布 12/10、明细 William 12/8–12/10。`runDailyJobNow`：应顺延 2 个工作日 → `OP List!P25`（更新发布时间）= 12/12，N 保留 12/10，明细变 12/10–12/12，`delay.871 = {days:2}`。再运行一次 `delays: []`，不叠加。
- 把 871 改成 3.待开发后运行：`action: final`，`delay.871 = {days:2, final:true}`，日志「确认逾期最终顺延 2 个工作日」；再运行无动作。
- 管理员在抽屉「修改延期」里选「外部依赖」、顺延 1 天、填原因：`延期标注!A2` 一行（871 | 外部依赖 | 1 | 原因 | william.he | 13:27:00）；P25 变 12/11，明细变 12/9–12/11（`F5-delay-override-01.png` 是对话框，`F5-delay-override-02.png` 是保存后的抽屉：「已自动顺延 1 个工作日」「已人工调整：归属：外部依赖 · 顺延天数：1 · 原因 … · 修改人」）。时间轴条块上有紫色「已人工调整」标签，悬停看原因。

### 4. 开发逾期 —— 通过
872 `[TEST] 开发逾期`（4.开发中，预计发布 11/27）：看板标红「开发逾期 2 个工作日」，`OP List!O24` 空、N 仍是 11/27，没有被改。另 844 显示「开发逾期 1 个工作日」（`F5-load-01.png` 里可见）。

### 5. 铃铛提醒 —— 通过
- Adhoc 实时：Playwright 在 OP List 第 3 行输入 `[TEST] Adhoc 实时`，onEdit 编号 873，提醒页 13:28:02 出现 `Adhoc 新增|873`。
- 兜底：867 用 `apiAddItem` 放进 Adhoc 区（不触发 onEdit），`runDailyJobNow` 的 13:11:11 生成提醒。偏差：计划写的是 MCP 写入，实际用 `apiAddItem`，同样不触发 onEdit，等效。
- Waiting Pool：874（计划 12/8–12/12，周期内）改成 2.待确认后 `runDailyJobNow` 生成提醒，点「移回 Developing」→ 确认 → 874 回到 Developing 并标记已处理；875（计划在 2027-02，周期外）没有提醒。
- 数量变化：3 → 2（移回）→ 1（标记 873 已处理）。
- 只有管理员看到：把 `配置!D2` 临时改成「技术」，页头只剩「新增需求」、铃铛隐藏、`reminders = null`（`F5-bell-tech-hidden.png`），随后改回管理员。
- 截图 `F5-bell-01.png`（面板 3 条，Waiting Pool 条有「移回 Developing」）、`F5-bell-02.png`。

### 6. 汇总邮件 —— 通过
- 发信授权：14:05 的 `digestTick` 失败，报「没有 MailApp.sendEmail 权限（script.send_mail）」。manifest 里已有这个 scope，问题是从未授权，不是触发器建得早。主人 14:53 在编辑器运行 `MailAuthTest.authorizeMailTest` 完成授权并收到测试邮件（message id 1a2306133a5071fc）。
- 授权后重装触发器：`installTriggers` 删 3 个、重建 3 个，`listTriggers` 见下面第 8 条。
- 汇总邮件：`runDigestNow(true)`（强制）14:55 发出，主题「[Ops Board 测试] 汇总 2026-12-01 14:55（中国时间）」，收件人 william.he@yamibuy.com，**message id 1a23063258f9b25d**，Date 06:55:30 UTC。内容分组：未处理的提醒 1、开发逾期 2、未来一周要发布 4、本周负载超过 100% 的人 2。
- 同一时段只发一次：设置为每天 14 点后，`digestTick` 14:56 走正常路径发出第二封（`sent: true`，period 2026-12-01 14，脚本属性 `mail.lastPeriod` 记下）；紧接着再调一次返回 `already-sent`。
- 关闭后不发：设置为「关闭」，`digestTick` 返回 `reason: off, sent: false`。
- 最终设置：每周、周二、9 点（`apiSaveSettings` 返回 `f=每周 w=周二 h=9`，配置页参数块同步）。
- 偏差：计划要求等整点后用定时触发查到邮件，实际因为授权问题晚于 14:00，邮件靠强制发送补证，已注明；每小时运行的记录只有 14:05 一次（授权前失败），下一整点 15:00 的运行未等。
- 截图 `F5-settings-01.png`：设置面板，频率、星期、整点三个下拉，收件人只有 william.he@yamibuy.com，最后发送时段。

### 7. listTriggers —— 通过
`installTriggers` 之后 `listTriggers`：`onSourceEdit`（ON_EDIT，sourceId = 测试副本）、`dailyJob`（CLOCK，07:00 Asia/Shanghai）、`digestTick`（CLOCK，每小时）；`productionTriggerCount = 0`。

### 8. 状态看板列数 —— 与 FEAT-003 文字对齐
主人确认状态看板是 9 列（含 7.已取消）。FEAT-003.json 验收文字里「1–9 共 8 列」已改成 9 列；对照表和 plan.md 的 9 列写法本来就是对的。

### 9. 静态检查 —— 通过
- `node --check` 全部 `.js` 没有 FAIL；`.html` 的 `<script>` 解析输出 OK。
- 最长文件 Constants.js 558 行，都不超过 800 行。
- 含中文文件只用 fs_write / str_replace 写，没有用 PowerShell 写文件。

## 触发器、脚本属性、数据清单

| 类别 | 内容 |
|---|---|
| 触发器 | `onSourceEdit`（测试副本编辑）、`dailyJob`（每天 07:00 中国时间）、`digestTick`（每小时） |
| 脚本属性 | `delay.<编号>`（JSON，已顺延天数和是否最终）、`adhoc.known`（上次的 Adhoc 编号集合）、`mail.lastPeriod`（最后发送的时段） |
| 邮件 message id | 汇总 1a23063258f9b25d（14:55）；授权检查 1a2306133a5071fc（14:53）；14:56 的第二封汇总在 Gmail 里同主题，未单独记 id |
| 测试行（OP List） | 865 负载90%黄、866 负载120%红、867 Adhoc 挤占（Adhoc 区）、868 低优先级被挤、869 James 临时投入、870 William 自己的工作、871 确认逾期（延期标注 1 行）、872 开发逾期、873 Adhoc 实时（Adhoc 区，无 Function）、874 池内周期内（已移回 Developing）、875 池内周期外（Waiting Pool） |
| 辅助表格 | 工作日历 6 行；排期明细 865–871；延期标注 871；提醒 3 行（867、873 未处理已处理各一，874 已处理） |

## 遗留
1. 873 是输入测试时的空行（没有 Function、Owner、状态），留着，主人可以删。
2. 861 人天显示 1/1/1900（FEAT-004 遗留），没动。
3. Closed OP 里脚本归档的已完成项按 Q4 计入负载；当前数据没有这种行，未单独验证。
4. 每小时 `digestTick` 在 15:00 之后的运行记录没有等到，由主人或后续步骤用 `get_script_activity processes` 补看。
5. 发信授权只能由主人本人点一次；以后换账号或改 scope 需要重新授权。
