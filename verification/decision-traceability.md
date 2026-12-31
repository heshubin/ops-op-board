# Ops × Tech 项目看板 D1–D23 验证对照表（第一轮）

- 作者：William.He（记录：Kiro）
- 日期：2026-12-01（中国时间 15:00–15:25）
- 设计：`2026-11-30-ops-op-board-design.md`。证据来源：`verification/FEAT-003/004/005-findings.md`、`verification/d1-d23-verification.md`（旧对照表，行号和读数细节在里面）、`verification/FEAT-00x/*.png`、本轮新增的 `verification/round1/*.png`。
- 环境：测试副本 `1Twq8bEj46pY0LqWy3HmPQ868D1vgE9GoLUFlN8TUlM4`（唯一读写对象）；正式表 `1HrfnB-x6LtCPKlCRDkbl4qqhiawRpHg74E4e80r6SDo` 本轮没有读写；Apps Script `1T__5Fh_…8IWFd_SC`；部署「Ops Board 测试」`AKfycbxedk4…kuAiKV-A` 本轮从版本 9 更新到**版本 11**；原部署「PD 看板 应用」没动；邮件只发给 william.he@yamibuy.com。
- 本文件第一轮写于 15:00–15:25；**第二轮（2026-12-01 15:30–16:00）按 review.json 的 R1、R2、R3 修复，结果在文末「第二轮」一节**。第一轮里和第二轮冲突的描述（第 4 节 round1 与 FEAT-005 行的「正常」、D23 的待观察项）以第二轮为准。
- 第二轮部署版本 14（版本 12：隐藏背景文字、日历图例、点状标记左移；13：整段在窗口左边的条块文字隐藏；14：条块文字也左移到窗口边缘）。`docs/active/ops-op-board` 不是 git 仓库，没有提交。

## 本轮做了什么

1. 逐条核对 D1–D23：读 3 份 findings、旧对照表和设计文档，把每条决策对应到表格读数、日志行、执行记录或截图。
2. 把 `verification/` 下全部 42 张看板截图逐张用 read_file 打开看过（清单见第 4 节）。发现 3 个显示问题，已修、已部署、已重新截图并重新打开看过（第 3 节）。
3. 重新确认两项外部证据：Gmail 里两封汇总邮件都在收件箱（第 2 节 D23）；Apps Script 执行记录里 `dailyJob` 由触发器自动运行过（第 2 节 D2）。
4. 没有新增测试数据，没有写测试副本的表格。

## 1. 要求逐项覆盖

| 要求 | 对应决策 | 结论 | 主要证据 |
|---|---|---|---|
| 看板和表格两个入口的新增双向同步 | D16、D21 | 通过 | 第 2 节 D16、D21 |
| 写回冲突检测 | §11 | 通过 | FEAT-004-findings 第 3 条；`F4-conflict-01.png` |
| 管理员、技术、业务三种角色权限 | D9、§9 | 通过 | FEAT-004-findings 第 1、2 条；`F4-role-tech-01.png`、`F4-role-biz-01.png`、`F5-bell-tech-hidden.png` |
| 多人排期明细 | D7、§6 | 通过 | FEAT-004-findings 第 5 条；`F4-details-01.png`、`F4-drag-01.png` |
| 工作日历（放假、调休、加班、请假、待定） | D13、§7 | 通过 | FEAT-005-findings 第 1 条；`F5-calendar-01/02.png` |
| 确认逾期自动顺延和管理员修改 | D12、§3.2 | 通过 | FEAT-005-findings 第 3、4 条；`F5-delay-override-01/02.png` |
| 负载计算和 20% 预留 | D8、§3.3 | 通过 | FEAT-005-findings 第 2 条；`F5-load-01.png`、`F5-squeeze-01.png` |
| 固定产能和临时投入 | D14、Q5 | 通过 | `F5-load-01.png` 顶部「固定产能 / 临时投入（James Wu）」；FEAT-005 第 2 条团队汇总 |
| 邮件频率设置，实际收到邮件 | D23 | 通过，另有一项待观察（第 5 节） | 第 2 节 D23 |
| 时间轴滚动、缩放、超出范围标记 | D15、§8.1 | 通过（8 周 / 季度表头已修） | FEAT-003-findings 第 3 条；`round1/F3-zoom-8w-04.png`、`F3-zoom-quarter-04.png` |
| 风险清单「缺人天或缺计划开始」 | §8.3、R23 | 通过 | FEAT-003-findings 第 7 条；`F3-risk-01.png`（13 条）、`F3-risk-02-bottom.png` |

## 2. D1–D23 对照

「读数」指对测试副本表格或辅助表格的读取结果，「日志」指变更日志页的行，「记录」指 Apps Script 执行记录。行号会随排序和归档变化，以当时写的为准。

| # | 决策 | 在测试副本上做了什么 | 证据 | 结论 |
|---|---|---|---|---|
| D1 | Sheet 为数据源，Apps Script 网页应用，可写回 | 复用「PD Project Dashboard」项目，部署版本 11 | /dev、/exec 能打开，页头有中国时间说明和访问者角色（`F3-dev-01.png`、`F3-exec-01.png`）；写回见 D9、D16、D21；执行记录里 apiUpdateField、apiSaveSchedule 等写接口都 COMPLETED | 通过 |
| D2 | 只排 Developing，Priority 从高到低；每天定时、管理员按钮、看板操作后各排一次 | `runSortNow`、看板「手动排序」、看板写入后自动排 | 读数：`OP List!A5:D67` 排序后 D 列 96→50 递减，空 Priority 在后，同优先级按添加日期（旧对照表 D2）。看板按钮提示「排序完成：移入 0 条，移动 0 条」，日志第 81 行（FEAT-004 第 8 条）。**每天定时**：记录显示 `dailyJob` 在 2026-12-01 23:42Z（中国 12/1 07:42，触发器自动运行）COMPLETED，耗时 14 秒（takeover-audit 第 2 节） | 通过 |
| D3 | 新增区填 Priority 后排序时移入 Developing | 853 写在新增区 Priority 75 | 读数：853 从新增区第 106 行移到 Developing 第 19 行；日志「分区 新增/未排优先级 → Developing」（旧对照表 D3） | 通过 |
| D4 | 6.已完成 立即归档 | 表格改状态（855）；看板拖到 6.已完成（863） | 读数：`Closed OP!A477` = 855，F 列链接保留，完成日期写入；透视表 William / Tech / Grand Total 各 +1。看板拖动弹确认框，确认后 `Closed OP!A479` = 863，日志第 58–60 行（`F4-kanban-drag-01.png`）。7.已取消 同路径（856），不计入透视表 | 通过 |
| D5 | 8.已合并 不动 | 858 改成 8.已合并 | 读数：858 仍在 Developing；Closed OP 无 858；日志只有 Status 一行 | 通过 |
| D6 | 9.Hold 移到 Waiting Pool | 表格改 857（Developing）、854（Adhoc）；看板拖 864 | 读数：三条都在 Waiting Pool 标题下第一行；日志有「分区 → Waiting Pool」；看板提示「已移到 Waiting Pool」 | 通过 |
| D7 | 人天 = 每人投入之和，可逐人设置 | 860 排期明细 Jun 10 / Luke 5 / Nikki 3，时间轴拖 Nikki 一段 | 读数：`OP List!A24:Q24` Tech Owner `Jun/Luke/Nikki`、人天 18、计划开始 12/1；`排期明细` 3 行；拖动后第 4 行变成 12/15–12/17，日志第 48 行；`F4-details-01.png`、`F4-drag-01.png` | 通过 |
| D8 | 20% 插单预留；技术工作在 OP List（Function=Tech） | 867（Adhoc，Nikki 3 天）+ 860 + 868 | `debugLoad`：Nikki 12/15 周可用 6、排期 8 = 133%，Adhoc 3 > 预留 1.2，被挤出 868（P10）；`F5-squeeze-01.png`、`F5-load-01.png` | 通过 |
| D9 | 权限：管理员全部；技术改日期状态负责人；业务只改自己需求的确认截止 | `配置!D2` 临时改成技术、业务，调越权接口 | 技术、业务调管理员动作全部 `FORBIDDEN`，表格和日志无变化；业务改 860（William）确认截止成功、861（Claire）FORBIDDEN；`F4-role-tech-01.png`（只剩新增按钮）、`F4-role-biz-01.png`（只有确认截止可保存）；`F5-bell-tech-hidden.png`（技术看不到铃铛）；已改回管理员 | 通过 |
| D10 | 确认前不给承诺 ETA | 1/2 状态只画确认截止菱形 | 风险清单「没有 ETA」只含 4.开发中的 OP-40905；状态 2 的 OP-4024 等没有进这一组（`F3-risk-01.png`） | 通过 |
| D11 | 1/2 虚线、3/4/5 实线、6/7/8 灰 | 修复 vis 自带样式把虚线改回实线 | 计算样式 dashed ×1、solid ×5、grey ×1；`F3-style-sim-01.png`（37122 橙色虚线）、`F3-style-sim-02-zoom.png`。测试副本没有 1/2 状态时间段，虚线是页面内存模拟，没改表格。FEAT-005 后 `F5-load-01.png` 里 874「池内周期内」2.待确认 的虚线条是真实数据 | 通过 |
| D12 | 确认逾期顺延；开发逾期标红；管理员可改 | 871 确认逾期；872 开发逾期 | 871：`runDailyJobNow` 顺延 2 个工作日，`P25` = 12/12，N 保留，明细同移；再跑不叠加；改 3.待开发 后 `final`，日志「最终顺延 2 个工作日」；管理员改外部依赖、1 天、填原因，`延期标注!A2` 一行，`F5-delay-override-01/02.png`。872 标红「开发逾期 2 个工作日」，O 列未改（`F5-load-01.png`） | 通过 |
| D13 | 周二到周六；周日周一默认隐藏；日历可标记 | 工作日历页 6 行 | 默认横轴只有二到六；「显示全部日期」后出现日、一（`F3-show-all-dates-01.png`）；放假 12/22–23 斜纹、12/13 调休上班单独一列、12/7 Perry 加班、12/9 Luke 请假、1/1「1?」（`F5-calendar-01/02.png`）；`debugCalendar` 可用天数和手算一致 | 通过 |
| D14 | William 不计入产能，可添加自己的工作 | 看板新增 860、863、864、870（Project Owner William） | William 不在固定产能里；870 只显示天数不算百分比；团队汇总「固定产能 29.7 / 25 天」不含 William；日志第 31–32、52–57 行 | 通过 |
| D15 | 时间轴左右滚动，不限 4 周 | Shift+滚轮、拖动、上一周/下一周、季度 | Shift+滚轮窗口 12/1–12/12 → 12/29–1/16；季度 12/1–2/27（`F3-scroll-01.png`、`F3-zoom-quarter-01.png`） | 通过 |
| D16 | 新增双向同步；读数据改为服务端快照（2026-12-02 主人确认，U2–U4）：表格改动由触发器把快照标记为过时，每分钟的 `snapshotTick` 重建，看板约 1–2 分钟内出现；「刷新」立即从表格重读；写入仍直接写表格 | 看板新增 861；表格里在第 113 行输入 862；体验升级后见 ux-test 新报告 | 861：返回编号 861，日志第 34–36 行，`OP List!A19` 位于 80 与 75 之间，添加日期 12/1（`F4-add-01.png`）。862：表格输入后触发器编号，日志第 49–51 行（来源 = 表格），看板刷新后出现在「待排期」（`F4-sheet-input-01.png`、`F4-sheet-sync-01.png`）。快照做法的证据见 ux-test 新报告 | 通过（快照做法待走查） |
| D17 | 只显示周期内的工作 | `debugBoardSummary` 对照 OP List | 规则 2 命中 12 条、规则 3 命中 8 条、规则 4 命中 496，与 MCP 读出的 OP List 逐条一致；周期外的 396、121、692、693、802 不显示（FEAT-003-findings 第 1 条） | 通过 |
| D18 | Adhoc 始终显示、标红、提醒管理员 | 867 用看板放进 Adhoc 区；873 在表格 Adhoc 区输入 | 873 编号后 13:28:02 出现提醒；867 由每日扫描兜底 13:11:11；铃铛 3→2→1（`F5-bell-01/02.png`）；红色 Adhoc 标签排在前（`F3-style-sim-01.png`、`F5-load-01.png` 里 867） | 通过 |
| D19 | 中国时间；「计划开始」列在确认截止与预计发布之间 | 插列、设时区 | `OP List!K1:P1` = Tech Owner、人天、确认截止时间、计划开始、预计发布时间、更新发布时间；`scriptTimeZone: Asia/Shanghai`；页头「中国时间，周二至周六对应美国周一至周五」 | 通过 |
| D20 | Waiting Pool 不自动移回；排进周期的提醒管理员 | 874 周期内、875 周期外 | 874 改成 2.待确认后生成提醒，点「移回 Developing」→ 874 回到 Developing；875 无提醒；857 在 9.Hold 时移回被拒（INVALID）（`F5-bell-01.png`；FEAT-004 第 8 条） | 通过 |
| D21 | A 列编号脚本生成，两个入口同一计数器 | 维护入口（`runNumberingNow`）、表格入口（触发器）、看板入口（`apiAddItem`） | 计数器依次 849→852（维护）→859（表格入口）→860/861（看板）→862（表格），无重复；`debugSnapshot duplicateNumbers: {}`；日志「编号」行三个来源 | 通过 |
| D22 | 周期 = 本周（周二）起 4 周，滚动 | `debugBoardSummary` | cycle 2026-12-01 至 2026-12-26，页头「周期 12/1–12/26」；例会视图 W1–W4（`F3-meeting-01.png`） | 通过 |
| D23 | 铃铛 + 汇总邮件，频率可设，默认每周二 09:00 | 设置面板改频率；`runDigestNow(true)`、`digestTick` 各发信；关闭后再试 | **本轮重新查 Gmail**：`subject:"Ops Board 测试" 汇总` 返回 2 封，都带 INBOX 标签：`1a23063258f9b25d`「汇总 2026-12-01 14:55（中国时间）」、`1a23063c1b0d05ac`「汇总 2026-12-01 14:56（中国时间）」，发件人和收件人都是 william.he@yamibuy.com。同一时段第二次 `already-sent`，关闭后 `off`；最终设置每周、周二、9 点（`F5-settings-01.png`）。授权测试邮件 `1a2306133a5071fc` 主人已收到。**每小时触发器自动运行（第二轮补，R2）**：执行记录里 `digestTick` 在 2026-12-01 07:43:31Z（中国 15:43）COMPLETED，耗时 2.6 秒；这一刻前后只有 apiGetBoardData 和 doGet，没有人为调用 digestTick（手动调用只有 06:55–06:56Z 那三次），是 06:55Z 重装的触发器按小时自动执行。该时刻不是设置的周二 9 点，所以只做判断、没发信 | 通过 |

## 3. 本轮发现并修复的显示问题

| # | 问题 | 原因 | 修复 | 重新截图（已打开查看） |
|---|---|---|---|---|
| 1 | 8 周、季度视图的日期表头挤在一起，如「六 12二 15」「六 19二 22」（`F3-zoom-8w-01.png`、`F3-zoom-quarter-01.png`） | 每格太窄，放不下「周几 日」 | `js_timeline.html` 加 `narrowAxis()`：可视范围超过 5 周时只写日期数字；`js_admin_calendar.html` 的 `minorLabel` 覆盖也改用它（FEAT-005 用同名函数重新赋值覆盖了基础版，第一次只改基础版没生效，用 `minorLabel.toString()` 查出来） | `round1/F3-zoom-8w-04.png`（表头 1、3、5、7…）、`round1/F3-zoom-quarter-04.png`；4 周仍是「二 1、三 2…」 |
| 2 | 状态看板出现「未填状态」第 10 列时，该列被页面右边缘截掉一部分（`F4-kanban-drag-01.png`、`F4-role-tech-01.png` 等） | `.kanban` 写死 9 列，第 10 列按内容宽度溢出 | `css_main.html`：`grid-auto-flow: column` + `grid-auto-columns: minmax(150px, 1fr)`，超出时横向滚动 | `round1/F3-kanban-02.png`；页面内读 `.kanban`：10 列，scrollWidth 1572、clientWidth 1537，可横向滚动 |
| 3 | （记录，未改）时间轴条块文字伸出条块外时，条块边框线穿过文字，例如「OP-40979」 | vis 条块宽度小于文字，文字溢出（`.vis-item-overflow` 设为 visible 是为了让短条块的文字可读） | 不改。改成裁剪会让短条块看不到需求名 | `F3-timeline-by-person-01.png` 等 |

代码改动：`css_main.html`、`js_timeline.html`、`js_admin_calendar.html`（src/ 与线上一致）。部署版本 10（第一次）、11（含日历覆盖修复）；`/exec?v=12` 打开后 console 0 error。

## 4. 截图逐张查看清单（42 张）

每张都用 read_file 打开看过。「正常」= 内容对应、有数据、无空白、布局无遮挡。

| 目录 | 文件 | 结果 |
|---|---|---|
| FEAT-003 | F3-timeline-by-person-01 | 正常。泳道、虚线、今天标签完整；个别条块文字被边框线穿过（第 3 节 #3） |
| | F3-timeline-by-req-01 | 正常。需求名、Project Owner、Tech Owner 完整 |
| | F3-zoom-2w-01、F3-scroll-01、F3-scroll-edge-01、F3-edge-jump-01、F3-show-all-dates-01、F3-filter-01、F3-dev-01、F3-exec-01、F3-style-sim-01、F3-style-sim-02-zoom | 正常。越界标记「◀ 11/26 起」「12/17 ▶」、筛选后计数 2、周日周一开关都对 |
| | F3-zoom-8w-01、F3-zoom-quarter-01 | **有问题**（第 3 节 #1），已修，见 round1 |
| | F3-kanban-01、F3-risk-01、F3-risk-02-bottom、F3-meeting-01、baseline-confirm | 正常。状态看板 9 列；风险清单 19 条，缺人天或缺计划开始 13 条；例会三块 + 未来 4 周 |
| FEAT-004 | F4-details-01、F4-drag-01、F4-add-01、F4-conflict-01、F4-role-tech-01、F4-role-biz-01、F4-admin-batch-01、F4-sheet-sync-01、F4-sheet-input-01 | 正常（表格截图 F4-sheet-input-01 显示新增区第 113 行 862）。F4-kanban-drag-01、F4-role-tech-01 的「未填状态」列被截断，已修（第 3 节 #2）。F4-sheet-input-01 的 A113 = 862 与对照一致 |
| | F4-kanban-drag-01 | 确认框文字正确；右侧列被截（已修） |
| FEAT-005 | F5-load-01、F5-squeeze-01、F5-calendar-01、F5-calendar-02、F5-bell-01、F5-bell-02、F5-bell-tech-hidden、F5-delay-override-01、F5-delay-override-02、F5-settings-01、probe-01 | 内容对（负载分级、明细弹窗、斜纹、上班列、「1?」、铃铛、延期对话框、设置面板），**但 F5-calendar-01/02、F5-bell-01 有叠压（审查 R1）**：加班标签「Perry」压在「负载90%黄」条块文字上，泳道背景的「140%」红字压在 OP-38307 条块文字上，Luke 行有被裁成「工作日」的标签。第二轮已修，以 `round2/` 截图为准 |
| round1 | F3-zoom-8w-04、F3-zoom-quarter-04、F3-kanban-02 | **第一轮写「正常」不准确（审查 R1）**：8w、季度里放假斜纹标签压在 William 条块文字上，Luke 泳道左缘露出被裁成「日」「工作日」的红色逾期标签。已在第二轮修复，以 `round2/` 截图为准 |

未看的截图：`F1-webapp-hello-01`、`F2-*` 三张（Apps Script 编辑器和触发器页）在旧对照表 P13、T1 里已写明查看，本轮没有重开。早期探测图 `board.png`、`timeline.png`（根目录）是旧版 board.html，不属于当前看板，没看。

## 5. 未结项（需要后续轮次或主人处理）

1. ~~每小时 `digestTick` 的定时运行~~：已在第二轮确认，07:43:31Z 有自动运行记录（见 D23）。
2. **861 的人天显示为 1/1/1900**：第二轮已清空 `OP List!L16`（MCP clear_values），没有再截图确认卡片；单元格的日期格式还在，下次由看板写入时 `writeCell_` 会设回常规格式。
3. **测试副本里的测试数据**：861、873（空行）、853、857、858、860、862、864、865–875 等，结束后需要主人确认是否清理。
4. 主人多建的项目「Ops Board（测试）」`1OEclF-YnSa8Q37UKUolxXDymd2-MTwdI0WmyrlgK5YUxxdfNudC6xkrJ` 仍未使用、未删除。
5. FEAT-005 按设计验证时，Closed OP 里「脚本归档的已完成项按 Q4 计入负载」当前数据里没有这种行，未单独验证。
6. P5 接入正式表不在范围。

## 6. 静态检查

本轮改动的 3 个文件行数：`js_timeline.html` 512、`js_admin_calendar.html` 322、`css_main.html` 229，都小于 800。新增函数 `narrowAxis` 9 行，常量 `NARROW_AXIS_MIN_WEEKS`（5）有注释。`js_timeline.html`、`js_admin_calendar.html` 抽出 `<script>` 后 `node --check` 通过（exit 0）。含中文文件只用 fs_write / str_replace 写，没有用 PowerShell 写文件。

## 7. 第二轮：审查 R1、R2、R3 的修复和验证

环境同上；只写测试副本 `1Twq8bEj…` 和它的辅助表格 `1j2wSJ-…`（配置页角色，测完已改回「管理员」）。Chrome CDP localhost:9222 本机没开，截图用的是已登录的 Playwright 浏览器（同一个 Google 账号）。正式表没有读写。

### R1 时间轴叠压和裁切（已修）

| 问题 | 原因 | 修复（新文件 `src/js_admin_viewfix.html`，`index.html` 加一行 include；其他脚本没动） |
|---|---|---|
| 放假、加班（Perry）、上班、负载百分比的文字画在泳道背景里，压住条块文字 | 背景条目的 `bg-label` 在条块下层，但条块底色半透明，文字透出来 | CSS 隐藏 `.bg-label`（斜纹、底色、悬停提示保留）。负载百分比本来就在泳道头的小格里；日历例外改写在图例后面：「放假 12/22、12/23」「调休上班 12/13」「加班 12/7 Perry」「请假 12/9 Luke」「待定 1/1」 |
| Luke 泳道左缘露出被裁成「日」「工作日」的红色标签 | 条块或旗标起点在窗口左边，文字比条块长，内容从条块起点向右排，起点在左侧标签列后面，左半截被裁掉 | `pinPointLabels`：每次重画后，文字起点在窗口左边缘之外的 `.it` 右移到窗口左边缘（先统一读位置再统一写）；`hideEndedBeforeWindow`：整段已结束在窗口左边的条块文字隐藏 |

验证：页内读 `#tl-legend` 文字包含五类日历例外；`.bg-label` 可见数 0；被右移的标记数 2。**重截并逐张打开看过**：

| 截图 | 看到的 |
|---|---|
| `round2/R1-8w.png`（8 周） | 无叠压；Chris 泳道里「负载90%黄」条块文字完整，没有「放假」「Perry」；Luke 泳道左缘的「日」消失，「开发逾期 2 个工作日」标签随旗标完整显示在「⚑ 无 OP 号 [TEST] 开发逾期 William · 发布 11/27」后面；图例后面一行是日历例外 |
| `round2/R1-quarter.png`（季度） | 同上；表头只有月份，没有叠字；Luke 泳道左缘不再有「工作日」残片 |
| `round2/R1-week-1215-with-holiday.png`（4 周，12/15 起） | 12/22–12/23 斜纹和 12/29 起的列没有文字压条块；Nikki 133% 红底、Adhoc 条块文字完整 |
| `round2/R1-week-1208-with-workday-col.png`（4 周，12/8 起） | 12/13 周日上班列（橙色底）单独一列，没有「上班」文字压条块；Jun Qu 泳道的「◀ 11/26 起」「◀ 12/2 起」标签完整 |

加班 12/7 Perry 的那一天在上面 4 张的窗口之外（窗口从 12/8 起）。它的显示靠图例「加班 12/7 Perry」，表头和悬停提示没有改。第二轮没有再把窗口滚到 12/7 截图。

仍存在、没有改：条块文字比条块长时边框线穿过文字（第 3 节 #3）；状态看板第 10 列「未填状态」靠横向滚动查看。console：0 个页面错误，只有 vis 对 `horizontalScrollKey` 选项的提示和 csp.withgoogle.com 的 502（Google 页面自己的请求）。

### R2 digestTick 自动运行（已确认）

`get_script_activity processes`（100 条）：`digestTick` 07:43:31Z COMPLETED（2.6 秒）。06:56Z 之后到 07:43Z 之间没有任何手动调用 digestTick，所以是 06:55Z 重装的小时触发器自动执行。该时刻中国时间周二 15:43，不是设置的 9 点，所以没有发信。

### R3 两处截图描述（已更正）

- 冲突：`F4-conflict-01.png` 拍在刷新中途。重做：抽屉打开 861（确认截止 12/5）→ MCP 把 `OP List!M16` 写成 12/4 → 抽屉里改 12/8 点保存 → 提示「此需求已被他人修改，已刷新」，等加载圈消失后截 `round2/R3-conflict.png`：抽屉确认截止 2026/12/04，后面的卡片也是「确认截止 12/4」，说明表格里别人写的值保留、界面已刷新。用确认截止而不是预计发布，因为预计发布有值时看板写的是「更新发布时间」列，不适合演示。M16 已用 MCP 改回 12/5/2026。执行记录里 07:52:13Z 的 `apiUpdateField` 是这次被拒绝的保存。
- 业务角色页头：`配置!D2` 改成「业务」，刷新，`round2/R3-role-biz-header.png`：页头右侧只有「William He 业务」和刷新，没有新增、排序、批量、日历、设置按钮，没有铃铛；页内读 `hdr-actions` 为空、铃铛隐藏。已改回「管理员」（MCP 写入返回成功；改回后没有再刷新页面确认）。
- 已更正的文件：`FEAT-004-findings.md` 第 3 条和第 11 条。`FEAT-005.json` 的 status 改为 done、findings 指向本文件。

### 第二轮没做的

- 没有重跑第一轮已经通过的验证（D1–D22 的读数和日志行）；它们的证据在第 2 节原样保留。
- `L16`（861 人天）清空后没有再截图看卡片。
- 没有把时间轴窗口滚到 12/7 截图 Perry 加班那天。

## 8. 体验升级（2026-12-02）

主人 2026-12-02 定稿的决定和补充规则，原文见 `workflow-ux/decisions.md` 第 6 节，实现记录见 `workflow-ux/impl-log.md`，走查证据见 ux-test 新报告。

| 编号 | 内容 | 实现位置 |
|---|---|---|
| U1 | Closed OP 先只读「完成日期」一列，再只读有完成日期的那一段行；编号计数器和归档仍读整页 | `SheetModel.js` `readClosedArchived_`，`BoardData.js` `computeBoard_` |
| U2 | 快照 gzip 后分块存在 CacheService，状态存在脚本属性；走脚本锁的写入、`onSourceEdit`、`onSourceChange` 都把快照标记为过时 | `Snapshot.js`、`Guard.js` `withScriptLock_`、`Triggers.js` |
| U3 | 每分钟 `snapshotTick`：先只读脚本属性和缓存键判断是否过时，没过时直接返回；过时才 `requireAdmin_()` 并重建 | `Snapshot.js` `snapshotTick`、`snapshotIsStale_` |
| U4 | D16 改为服务端快照；5 分钟自动刷新改为每分钟检查版本号；「刷新」强制从表格重读 | `WebApp.js` `apiBoardVersion`、`js_quiet.html` `checkBoardVersion`；设计文档 D16、§8.5 |
| U5 | 看板数据不存进浏览器，本地只存视图状态（加上周卡片是否折叠） | `js_state.html` `teamCollapsed` |
| U6 | 拖动或保存后改的那一条立即更新；负载、汇总、风险数由一次 `apiGetBoardData({fresh: true})` 静默换上，不整页重画，信息栏也不重画 | `js_quiet.html` `refreshQuietly`、`js_drawer_save.html` `patchDrawer` |
| U7 | 条块里不放延期标签，标签放到小卡片、悬停提示和风险清单；条块保留红色和橙色描边 | `js_admin_load.html` `rangeContent`、`barClasses`，`js_card.html`；设计文档 §8.1 |
| R24 | `snapshotTick` 是唯一一个不在第一行调用 `requireAdmin_()` 的定时入口；判断过时之前只读两个脚本属性和一个缓存键，不返回数据也不写 | `Snapshot.js` `snapshotTick` |
| R25 | doGet、`apiGetBoardData`（不带 fresh）、`apiBoardVersion` 用快照里的配置页人员表识别访问者；写接口仍现读配置页、现查权限 | `WebApp.js` `runApi_` 的 resolver 参数、`Snapshot.js` `resolveSnapshotVisitor_` |
| R26 | 拖动保存成功后的「撤销」把明细写回拖动前的行，走同一个 `apiSaveSchedule` 和版本号检查；按默认推算的需求撤销后明细行保留 | `js_schedule_edit.html` `undoMove` |

## 9. 第三轮体验改进（2026-12-08）

决策原文见 `workflow-ux3/plan.md` 第 2 节，主人答复见同文件 1.3；实现记录见 `workflow-ux3/impl-log.md`。部署「Ops Board 测试」版本 26（26 = 第 2 轮补充 D28；第 1 轮实现 19，自测修正 20、21；第 2 轮修审查意见 22，自测修正 24，23 与推送并行建成、未部署；25 按主人答复 UX4-5 选 a）。证据列指向 `workflow-ux3/test-report.md` 的测试项和截图（由测试步骤填写）；第 1 轮只做了冒烟自测，结果记在 impl-log。

| # | 决定 | 代码位置 | 证据 |
|---|---|---|---|
| D24 | 管理员改归档需求的完成日期、Tech Owner、Comment；「重新打开」移回 Developing，编号不变 | `ArchivedWrite.js` `apiSaveArchived`、`apiReopenArchived`、`writeReopenedRow_`；`js_archived.html`；`ConstantsWrite.js` `ACTIONS.EDIT_ARCHIVED`、`REOPEN_ARCHIVED` | test-report T7，截图 ux3-20…25 |
| D25 | Tech Owner 可写组名，展开成组员平均分配人天 | `PeopleGroups.js` `collectGroups_`、`addGroupEntries_`、`matchGroupName_`；`Config.js` `readConfigPeople_`、`buildPersonLookup_`；`WriteSupport.js` `normalizePersons_(text, lookup, allowGroups)`；`Schedule.js` 泳道展开；`js_local_item.html` `expandGroupNames` | test-report T3，截图 ux3-26…28 |
| D26 | 「设置 → 人员与权限」「数据源」页 | `PeopleAdmin.js` `apiSavePeople`、`validatePeopleInvariants_`、`writePeopleTable_`；`SettingsPanel.js` `sourceInfo_`；`js_people_admin.html`；第 2 轮：`css_ux3.html` 设置弹窗加宽到 1180 px、人员表各列最小宽度、滚动区 60vh，输入框悬停看全文（UX4-1） | test-report T2，截图 ux3-04…08 |
| D28 | 排期明细改动后发布日期同步为明细最晚结束日（拖动、信息栏、撤销），Q2 选列，同锁写入，发布日期参与冲突检查（主人 12/8 决定，推翻 §5.1「只提示」） | `ScheduleEtaSync.js` `normalizeReleaseRequest_`、`checkReleaseLocked_`、`syncReleaseFromSchedule_`、`restoreReleaseCells_`、维护入口 `maintenanceSyncRelease`、`debugReleaseMismatch`；`ScheduleWrite.js` `saveScheduleLocked_`、`writeScheduleLocked_`；`DrawerWrite.js` `saveDrawerLocked_`；`js_schedule_edit.html` `onSegmentMove`、`undoMove`、`showScheduleSavedToast`、`refreshReleaseFlag`；`js_local_item.html` `localReleaseSync`、`applyReleaseLocally`；`js_drawer_save.html` `releaseSyncedText`；部署 v26 | test-report 第 2 轮 R2-D28，截图 r2-40…46 |
| D27 | 日常和例会回顾的显示周数可设置 | `ViewSettings.js` `readViewSettings_`、`apiSaveViewSettings`；`js_timeline.html` `settingsWindow`、`viewDefaultWindow`；`js_meeting.html` 例会回顾按钮；第 2 轮：保存后 `refreshQuietly(true)` 立即重建快照、提示改为「本页点『今天』立即生效；新打开的页面和其他人约 1 分钟后生效」（UX4-2） | test-report T6、T8，截图 ux3-16…19、29、30 |
| U8 | 弹窗立即打开、打开期间不重复；设置先显示缓存再后台刷新 | `js_api.html` `openFormModal`、`closeFormModal`；`js_settings.html`；`SettingsPanel.js` `buildUx3Base_`（快照里给管理员的 `adminSettings`）、`apiGetSettings` | impl-log 第 1 轮冒烟：单次点击到弹窗出现 1–2 ms，设置、日历、新增需求各连点 5 次都只有 1 个弹窗；test-report T1，截图 ux3-01…03 |
| U9 | 每周分隔线、表头底色交替；周卡片、负载写「（周二–周六）」；周日表头「→」带悬停提示（第 2 轮主人答复 UX4-5 选 a：只标周日，「→」和日期文字同色） | `js_week_grid.html` `drawWeekGrid`、`restoreAxisLabelMarkup`、`weekNextMarker`（`UX.WEEK_NEXT_WEEKDAY = 0`）；`css_ux3.html` `.wk-next` `color: inherit`；`js_admin_load.html` `weekRangeLabel` | impl-log 冒烟：5 条周线、6 块底色，周卡片「12/8–12/12（周二–周六）」，「→」带 title；test-report T4，截图 ux3-09…11 |
| U10 | 单击日期表头标记放假、调休上班、待定、加班、请假；帮助弹层 | `js_header_mark.html` `onHeaderClick`、`openCalendarPop`、`quickMark`、`removeMark`；`js_help.html` | impl-log 冒烟：菜单出现、Esc 关闭（未保存）；test-report T5，截图 ux3-12…15；第 2 轮：`js_week_grid.html` `writeAxisLabel`、`axisLabelOverflows`——状态字离下一天文字不足 4 px（`CAL_TAG_MIN_GAP_PX`）时依次改成「16 假」、圆点（UX4-6）；impl-log 第 2 轮本地预览截图 `screens/impl-r2/header-tags-local-preview.png` |
| U11 | 新增需求未选 Function 只提示不拦截 | `js_add_form.html` `addFormProblem`、`refreshAddFunctionHint`；`ConstantsUiWrite.js` `ADD_FUNCTION_NEEDED` | impl-log 冒烟：提示出现，`addFormProblem` 返回空串；test-report T8，截图 ux3-31、32 |
| R27 | 组名不能和人名相同、组员只能是技术或管理员、日历和明细不接受组名、写回保留组名 | `PeopleAdmin.js` `validatePeopleGroups_`；`WriteSupport.js` `normalizePersons_` 的 `allowGroups` 只在 Tech Owner 打开；`SheetModel.js` 数据问题跳过组名 | test-report T2、T3 |
| R28 | 人员表防护：至少一个管理员、不能删自己或降级自己、邮箱域名与前缀唯一、姓名不改、版本号冲突检测 | `PeopleAdmin.js` `normalizePersonRow_`、`validatePeopleInvariants_`、`peopleVersion_`、`peopleConflictError_` | test-report T2，截图 ux3-06、07 |
| R29 | 改归档行：只认有完成日期的行、同编号多行拒绝、完成日期必填、带旧值冲突检测 | `ArchivedWrite.js` `findArchivedRow_`、`normalizeArchivedChanges_`、`parseArchivedValue_`、`saveArchivedLocked_` | test-report T7，截图 ux3-21、22 |
| R30 | 重新打开：状态 1–5、OP List 已有同编号拒绝、只删 Closed OP 这一行 A–R 单元格、不动透视表、写完排序 | `ArchivedWrite.js` `reopenArchivedLocked_`、`writeReopenedRow_`（`deleteCells(SpreadsheetApp.Dimension.ROWS)`） | test-report T7：透视表合计 441 → 442 → 441 |
| R31 | 四个显示范围参数，缺失或越界用默认，第一次保存时追加参数行 | `ViewSettings.js` `viewParam_`、`normalizeViewSettings_`、`writeOrAppendConfigParam_`；第 2 轮：`apiSaveViewSettings` 把配置页还没有的参数行也写上，第一次保存后 4 个参数都在配置页（UX4-8） | test-report T6 |
| R32 | 打开和「今天」按设置，本次打开期间保留手动范围，范围不再存浏览器 | `js_timeline.html` `ensureTimeline`、`navigate`；`js_state.html` `loadViewState`、`saveViewState` | impl-log 冒烟：重新载入和新标签页打开都是 12/1–1/2（设置 1 / 3），localStorage 里没有 window；test-report T6，截图 ux3-17、18、18b |

## 10. 第四轮：接手后 Round 1（2026-12-15，部署 v27）

本轮不新增决策，只做三件事：修 U10 的点击缺陷 K1、把两句注释对齐线上、删掉 `MailAuthTest.js`。

| 项 | 内容 | 代码位置 | 证据 |
|---|---|---|---|
| K1（U10 的缺陷修复） | 勾「显示全部日期」时周日标签「日 13→」比格子宽、溢到周一上，点文字中间打开的是周一。改为按**点中的日期标签**算日期，点标签框空白/格子空白仍按位置算 | `js_header_mark.html` `clickedAxisDay`、`insideLabelText`、`onHeaderClick`；`js_week_grid.html` `axisLabelDay`（`restoreAxisLabelMarkup` 共用） | `rounds/round-1/test-report.md` T1–T3，截图 `k1-01`、`k1-02`、`r1-01`～`r1-04` |
| D28（线上复验） | 拖到别人泳道换人时同步发布日；信息栏同时手改发布日则以手填为准 | 未改代码，只验证 | test-report T6、T7（明细、Tech Owner、计划开始、N/O、日志、toast 全部核对） |
| R28（线上复验） | 人员表防护 | 未改代码，只验证 | test-report T4、T5：两位管理员时删另一位允许；删自己/降级自己分别提示「不能删除自己」「不能把自己改成非管理员」；只剩一个管理员时提示「保存后至少要有一个管理员」 |
| 清理 | `MailAuthTest.js` 无引用，已删除（v27 起线上不再有） | — | `rounds/round-1/impl-log.md` 第 1、6 节 |

## 11. 第五轮：接手后 Round 2（2026-12-15，部署 v28 → v29）

本轮不新增决策，只收尾 Round 1 留下的非阻塞建议。所有条目都以原有决策为准，不改设计。

| 项 | 内容 | 代码位置 | 证据 |
|---|---|---|---|
| R2-1 | 拖动保存/撤销后，悬浮卡里的「有效 ETA」「明细日期」「人天」跟着变；v28 的「先隐藏」在鼠标不动时会重现旧内容，v29 改为就地换 `innerHTML` | `js_schedule_edit.html` `refreshSegmentTooltip`（`tooltipHtml` 重算 title + `TL.itemSet.update` + 可见卡的 `innerHTML`），`saveScheduleQuiet` 成功时调用 | `rounds/round-2/test-report.md` T1、T2，截图 `r2-07`、`r2-05` |
| R2-2 / R1-1 | 信息栏同时手改「预计发布」时，toast 的「明细结束晚于有效 ETA」用**写入后**的 ETA 重算（D28 的 `manualRelease` 特例不变） | `ScheduleWrite.js` `manualReleaseEta_`；`DrawerWrite.js` `saveDrawerLocked_`（写完字段后覆盖 `scheduleResult.warning`） | test-report T3、T4，截图 `r2-08`、`r2-09` |
| R2-3 | 撤销把 N 清空时（原状态 N、O 都为空），发布日旗标立即从时间轴移除，不等后台刷新 | `js_schedule_edit.html` `refreshReleaseFlag`（`effectiveEta` 为空时 `TL.itemSet.remove`） | test-report T5，截图 `r2-10`、`r2-11` |
| R1-2 | 拖动落点吸附回原位时提示「位置没有变化」，不发请求、不进「保存中」 | `js_schedule_edit.html` `onSegmentMove`；`ConstantsUiWrite.js` `WT.DRAG_UNCHANGED` | test-report T6，截图 `r2-12` |
| R1-3 | 只剩一个管理员时，删自己/降级自己提示的是「不能删除自己 / 不能把自己改成非管理员」（R28 的两种保护都保留，`NEED_ADMIN` 仍兜底） | `PeopleAdmin.js` `validatePeopleInvariants_`（自身检查提前） | test-report T7（失败请求不写表，人员表仍 25 人） |
| R2-6 | `maintenanceSyncRelease` / `debugReleaseMismatch` 的运行顺序与备份要求写进交接文档 | `handover/01-看板功能说明.md` 第 11 节第 9 条 | 文档核对 |
| R2-7 | 写进变更日志的原因不再带决策号：只改一次性维护同步这一条；已写入的第 146 行保持不动 | `ScheduleEtaSync.js` `RELEASE_MAINTENANCE_REASON` | 代码核对 |
| R2-4 / R1-4 | r2-19 的时间轴空白在「改默认范围 → 保存 → 新开页面」两次都没复现；同时记录了一个既有行为：`VS.window` 存浏览器，重开页面先按上次范围 | 未改代码 | test-report T8，截图 `r2-13`、`r2-14`，`rounds/round-2/review.md` 第 5 节 |

## 12. 第六轮：接手后 Round 3（2026-12-15，部署 v30）——U12 按钮规范

本轮新增一条 UI 规范（不改变 D1–D28 / U1–U11 的业务决策）：

**U12 按钮与操作区**：一组按钮里次要操作在左、主要操作在右，一组最多一个主按钮；弹窗底部只用一个 `.form-actions` 操作区；间距统一 `--btn-gap: 10px`；主按钮最小 64×30、小号按钮高 26；修改型弹窗用「取消」，只读弹窗用「关闭」。

| 项 | 落地 | 代码位置 | 证据 |
|---|---|---|---|
| 设置弹窗保存/关闭竖排 | 三页保存收进弹窗底部，同一行「关闭｜保存」；数据源页没有保存动作时隐藏 | `js_settings.html`（`saveByTab`/`saveCurrent`/`syncSettingsSave`/`runSettingsSave`）、`js_people_admin.html` | `rounds/round-3/test-report.md` U1–U5、U14，截图 `r3-01`～`r3-04`、`r3-12` |
| 操作区容器与间距 | `.modal-actions` 合并到 `.form-actions`；`.drawer-foot`/`.card-actions`/`.sched-bar`/`.hdr-actions`/`.ract`/`.act`/`.drawer-head` 统一用 `--btn-gap` | `css_main.html`、`css_dialogs.html`、`css_admin.html`、`css_ux3.html` | U5–U10 的量值 |
| 尺寸不统一、文案切换跳宽 | `.btn` 30 高、最小 64 宽；`.btn-small` 26 高、不设最小宽；「保存中…」不跳宽 | `css_main.html:35`、`css_dialogs.html:76` | U9、U13（保存中仍 64 宽） |
| 主按钮位置 | 小卡片改「关闭｜打开详情」；铃铛「移回 Developing」放到最右；例会只留一个主按钮 | `js_card.html`、`js_admin_panels.html`、`js_meeting.html` | U8、U11；铃铛无数据，仅代码核对 |
| 弹窗底部位置与文案 | 日历操作区移到「已有例外」之后，「关闭」改「取消」 | `js_admin_calendar.html` | U6，截图 `r3-05` |
| 工具栏尺寸 | 「清除筛选」改小号，与图例/最大化一致 | `js_state.html` | U12，截图 `r3-11` |

## 13. 第七轮：接手后 Round 4（2026-12-15，部署 v33）——U13 品牌视觉

本轮新增一条视觉规范（不改变 D1–D28 / U1–U12 的业务决策）：

**U13 亚米品牌视觉**：标识用**亚米官方 logo 图标**（官方 PNG 裁成 96×96 内联为 `--logo-img`）+ 「YAMI 亚米」字标；品牌红 `--brand #e60012` 只用于 logo、页头 3px 细条、当前标签下划线与文字；**主按钮保持原来的蓝底 `--blue`**（v36 回退，红按钮观感不好）；危险动作用 `--danger #a61b1b`；`--red #e5484d` 继续专管逾期/风险/今天线；页头白底（内部工具，不用大面积红）；动效时长 `--t-fast .15s`、缓动 `--ease`，并支持 `prefers-reduced-motion`。

| 项 | 落地 | 代码位置 | 证据 |
|---|---|---|---|
| 页头品牌化 | 白底 + 顶部 3px 品牌红细条；官方 logo 图标 34px + YAMI 亚米字标，原标题降为副标题 | `index.html`、`css_main.html`、`css_brand.html` | 截图 `r4-23`（1440）、`r4-25`（1024） |
| 官方 logo 内联 | 横版官方 PNG 裁出圆标 96×96（2.1 KB）转 base64，存 `:root --logo-img`；页头 34px、空状态 20px 共用；不引外链 | `css_brand.html`、`index.html` | 截图 `r4-23`、`r4-26`；`.brand-mark` computed 为 base64 PNG |
| 页头名称简化（v34） | 副标题由「Ops × Tech 项目看板」改为「Ops × Tech 看板」；浏览器标签与邮件前缀不改 | `ConstantsUi.js` `BOARD_NAME` | 页面实测 `#hdr-title`，截图 `r4-27` |
| 主按钮回退蓝色（v36） | `.btn-primary` 由品牌红改回 `--blue #3a6fd8`；红色按钮观感不好 | `css_main.html` `.btn-primary` | 截图 `r4-29`，computed `rgb(58, 111, 216)` |
| 计划窗口底色回退（v35） | `.bg-plan` 由品牌红 3% 改回淡蓝灰 3% | `css_main.html` `.bg-plan` | 截图 `r4-28`，computed `rgba(58,111,216,.03)` |
| 日期表头逐日显示（v37） | vis `maxMinorChars` 7→4（每格最小宽度 49px→28px，匹配「三 15」），4 周/2 周逐日显示；8 周仍自动隔天 | `ConstantsUi.js` `AXIS_MAX_MINOR_CHARS`、`js_timeline.html` `timelineOptions` | 截图 `r4-30`，`step=1` |
| 红色收敛（主人反馈后） | v31 整条黑→红渐变被否，v32 改白底；页头按钮、铃铛改白底描边；分段/最大化选中改深蓝 | `css_main.html`、`css_admin.html`、`rounds/round-4/plan.md` 第 9 节 | 对比 `r4-02`（v31）与 `r4-13`（v32） |
| 品牌色 token | `--brand`/`--brand-dark`/`--brand-tint`/`--brand-ink`/`--danger`/`--ease`/`--t-fast` | `css_main.html` `:root` | computed：`.btn-primary` = `rgb(230,0,18)`，`--red` 未变 |
| 动效 | 按钮/卡片/条块过渡 0.15s、卡片悬停抬升 1px、logo 入场 `brand-in`、空状态小标记浮动，减弱动效偏好时全关 | `css_brand.html` | `.btn` transition-property 四项，`animation-name: brand-in` |
| 空状态 | 文字前 20px「y.」小标记 + 2px 浮动 | `css_brand.html` `.tl-empty::before` | 截图 `r4-16` |
| 窄屏页头 | ≤1180px 折两行，避免「中国时间」竖排（v31 时 1024 宽页头 237px） | `css_brand.html` `@media (max-width: 1180px)` | 截图 `r4-15`，页头 116px |

## 14. 第八轮：接手后 Round 5（2026-12-16，部署 v39）——发版前全量回归

本轮只读回归，**没有新增或修改业务决策，也没有改代码**。

| 项 | 结果 | 证据 |
|---|---|---|
| 发布物一致 | 本地 77 文件与线上 v39 逐文件 Hash 一致；测试部署 @39，PD 看板 应用 @1 未动 | `rounds/round-5/test-report.md` A1–A3 |
| 数据源隔离/安全 | 常量指向测试副本；正式表仅用于拦截；无密钥；触发器按记录均指向测试副本（API 403 未现场重列） | A3–A4 |
| 页面与响应式 | 1440 宽各视图、弹窗、浮层通过；1024×768 无溢出；控制台 0 error | B1–B9、C1–C2，截图 `b01`–`c03` |
| 数据不变量 | 回归前后 OP List/Closed OP/透视表 441+441/配置 25 人/排期明细逐值一致；变更日志无本轮写入 | D1–D2 |
| 遗留与修复 | ①空状态提示在图表下方（需下滚）→ v41 用 `tl-card-empty` 隐藏网格，提示回到首屏；②日期菜单点图表空白不关闭 → v41 菜单外 `mousedown` 改捕获阶段；均复测通过。③排期明细多 687 一行 → 主人确认还原，先备份两表再清空排期明细 687 行与 OP List 687 的计划开始/更新发布时间，排期明细回到 2 行 | `rounds/round-5/review.md`、`rounds/round-5/test-report.md` §8、§9 |
| 版本 | 测试部署 @41（`clasp version` 生成 41，另有同描述版本 40；PD 看板 应用 @1 未动） | `clasp deployments` |

## 15. 第九轮：接手后 Round 5 补充（2026-12-17，部署 v43）——D29 发布缓冲期

本轮新增决策 **D29 发布缓冲期**（并修订 D28 的同步方向）。设计文档顶部、D29、§6.4 与 `handover/01-看板功能说明.md` 都写明**排期同步是单向的（改排期明细 → 回写 OP List 发布日；直接改 OP List 发布日不反写排期明细）**。

| 项 | 结论 | 证据 |
|---|---|---|
| D29 缓冲期生成 | 未归档 + 有排期明细 + 有效 ETA 晚于明细最晚结束日，且间隔 ≥ 1 个工作日 → `item.buffer`（独立于 `item.segments`，不进负载/人天） | `Schedule.js` `buildReleaseBuffer_`、`BoardData.js` `buildItem_` |
| 801 实际显示 | 明细 11/26–12/12（主人改），ETA 12/18 → 条块后接浅灰蓝斜纹「缓冲 4 天」延伸到 12/18，位于最晚结束者 Jun Qu 泳道；按需求视图画父行汇总条后 | `rounds/round-5/screens/buffer-801-default.png`、`buffer-801-req.png`、`buffer-801-final.png` |
| 悬停卡 / 小卡片 / 图例 | 悬停提示「缓冲 12/13–12/18 · 4 个工作日 · 不计入投入，拖动右端可调整发布日」；小卡片有缓冲段；图例「缓冲期（不计投入）」 | `buffer-801-card.png`、`buffer-801-legend.png` |
| 拖缓冲段右端改 ETA | [TEST] 9999：拖 12/18 → 12/17，本地有效 ETA 12/17、缓冲 3 天；OP List P 写入 12/17、O 保留 12/18；测试行已清 | `buffer-test-item.png`、`buffer-eta-dragged.png`、`rounds/round-5/test-report.md` §12 |
| D28 修订（保留更晚 ETA） | 拖明细 +2 天到 12/14，ETA 保持 12/17，缓冲变 12/15–12/17；撤销恢复明细与缓冲；OP List N=12/3、P 仍 12/17 | `buffer-detail-moved.png`、`buffer-detail-undo.png` |
| 数据安全 | 测试前备份两张表，测后 OP List 复制恢复 diffs 0、排期明细与日志清空；正式表未写入；未发邮件；PD 看板 应用 @1 未动 | `handover/02-当前状态与未完成事项.md` 第 1 节 |
| 版本 | 测试部署 @43；`clasp push` → `clasp version` → `clasp deploy` 到固定部署 ID | `clasp deployments` |

## 16. 第十轮：Round 6 P5 正式表接入（2026-12-17，正式项目 v2 / 测试项目 v46）——D30 双项目隔离

本轮新增决策 **D30 双项目环境隔离**，正式环境首次上线。

| 项 | 结论 | 证据 |
|---|---|---|
| 双项目隔离 | 测试项目「PD Project Dashboard」用测试副本 + 测试辅助表格；新建正式项目「Ops Board 正式」`1KGq...` 用正式表 + 正式辅助表 `16L6...`；只有正式脚本 ID 进入 prod，测试环境硬拦截正式表 | `rounds/round-6/test-report.md` §1–§4、`src/Constants.js`、`src/Guard.js` |
| 正式表预检与修正 | OP List 补 I/J/N 列、清旧 New No. 与自增公式；重复 840/863 清空后重编 870–874；Closed OP 补 N–R 五列、A348/349 修回 649/648（最大 848），透视表 T2/W2 | `rounds/round-6/test-report.md` §2、MCP 读数核对 |
| 正式看板验证 | 正式部署 @2（v1/v2 只差注释），标题「Ops Board」无测试徽章，控制台 0 error；801 owner=Ziyi（正式表）、buffer 12/13–12/18 4 天；counts 18/106/0；快照包含新编号 870–874 | `rounds/round-6/test-report.md` §3 |
| 正式触发器 | 正式项目安装 5 个触发器，onSourceEdit/onSourceChange 指向正式表，snapshotTick/dailyJob/digestTick 时钟触发器正常列出 | `rounds/round-6/impl-log.md`、`listTriggers()` 返回 |
| 安全与权限 | 正式项目、正式辅助表仅 owner；正式邮件白名单默认只发 william.he@yamibuy.com；正式表接入前备份 `1g-FS...`、辅助表备份 `1wug...` | `handover/02` 第 1 节 |
| 版本 | 测试部署 @46，正式部署 @2；本地 `.clasp.json` 指测试，`.clasp.prod.json` 指正式 | `clasp deployments` |

## 17. Round 7 窄条块外侧可读标签（2026-12-17，测试部署 @47 / 正式部署 @3）

条块时间太短、内部放不下文字时，在条块外侧显示浅色小标签：按人写 OP 号 + 需求名，按需求子行写人员 + 投入天数；优先右侧，被邻近条块/标记占用或超出可视区域时改左侧，最多宽 170px；不改变条块宽度、拖拽和点击。改 `js_timeline.html`、`js_timeline_items.html`、`css_main.html`。测试环境 v47 与正式环境 v3 已截图验证，控制台 0 error，详见 `rounds/round-7/test-report.md`。

## 18. Round 8 正式上线后体验整改（2026-12-17，测试部署 @51 / 正式部署 @4）

本轮不新增业务决策（详见设计文档 §2.1 补注），处理正式上线后的 5 项体验问题，并补充测试环境测试体系与 UI 升级方案。

| 项 | 结论 | 证据 |
|---|---|---|
| 风险清单 | 无风险组收到顶部绿色 pill；只渲染有风险组；卡片最小宽 680、名称/说明列加宽不挤压；全空有提示 | `rounds/round-8/test-report.md` §3.1；测试风险合计 19 与基线一致，正式显示缺人天 5 / 负载 1 / 数据问题 23 |
| 状态看板 | 有卡片列 `minmax(240px,1fr)`，空列 54px 竖排 rail；空列仍保留 Sortable 拖拽目标 | `rounds/round-8/test-report.md` §3.2；1440 宽空列 54 / 满列 257，1024 宽空列 54 / 满列 240，页面无横向溢出 |
| 人天可编辑 | 抽屉新增数字字段，`EDIT_MAN_DAYS`（管理员/技术），`WRITE_KIND.NUMBER` >0 校验与数值归一化冲突比较；有明细锁定 | `rounds/round-8/test-report.md` §3.3；[TEST] 6653 人天 2→3.5 写表成功，0 被拒；测试行已清 |
| 负载 OP 号 | 本周构成与被挤清单优先显示 OP 号并可跳转 OpenProject，新窗口 `noopener`；无 OP 回退内部编号 | `rounds/round-8/test-report.md` §3.4；Perry 12/15 周 `OP-41340 / OP-41622 / OP-41571` 链接核对 |
| 待排期 | 服务端 `pending`（3/4/5 中 3 缺 ETA 或无排期段，不受显示规则限制），前端分「3.待开发 · 缺 ETA」「缺排期日期」两组并按筛选过滤；可点开抽屉；旧快照缺字段自动重建 | `rounds/round-8/test-report.md` §3.5；测试 14 项（11+3）含 670；正式 11 项全为 3.待开发缺 ETA 含 670 |
| 数据安全 | 测试前备份两张测试表；仅用 `[TEST]` 行写入，测后删行、还原编号计数器 6652、删日志 4 行并重建快照；正式表/正式辅助表格业务数据未写入 | `rounds/round-8/test-report.md` §1、§5；备份 ID `11JSN4...`、`1Jhaux...` |
| UI 升级方案 | 只出方案未改代码：设计 token、壳层、时间轴/看板/风险/抽屉、阶段路线与验收 | `rounds/round-8/ui-refresh-proposal.md` |
| 测试体系 | 新增 `handover/05-测试环境测试体系.md`：环境矩阵、备份与基线、L1–L6 分层、执行命令、清理与发布门禁 | 该文档 |
| 版本 | 测试 `v49`→`v50`（旧快照自动重建）→`v51`（待排期抽屉后台刷新不关闭），测试部署 @51；正式 v4，正式部署 @4；「PD 看板 应用」@1 未动 | `clasp deployments` |

## 19. Round 9 状态看板窄空列可拖入与状态分区配色（2026-12-18，测试部署 @53 / 正式部署 @5）

正式上线后主人反馈状态看板两个问题：窄空列拖不进卡片、各列范围不明显。详见 `rounds/round-9/`。

| 项 | 结论 | 证据 |
|---|---|---|
| 窄空列拖入 | 根因是空列 `h3 { height: 100% }` 把拖拽容器 `.klist` 挤到列底部可视区外；改为 `h3 height: auto`、`.klist flex:1` 撑满剩余列高、`.empty` 竖排「拖入改状态」且 `pointer-events: none`，空列 54→58px | `rounds/round-9/test-report.md` §2.2；实测 `[TEST]` 6653 从 3.待开发→窄空列 2.待确认→窄空列 1.需求中 均可拖入，toast 已保存，OP List Status 实际写入 `1.需求中` |
| 状态分区配色 | 每列按 `STATUS_COLORS` 设置 `--col-color/--col-bg/--col-border`，浅底 + 同色边框 + 顶部 3px 色条；空列 14% 浅底 + 虚线拖拽区 + 列头下方竖排提示；列间距 12px | `rounds/round-9/test-report.md` §2.1、§2.3；1440/1024 截图逐张查看 |
| 数据安全 | 仅测试副本新建 `[TEST]` 行并清理：删行、计数器还原 6652、删日志 5 行、全表搜索 6653 为 0、重建快照恢复 `displayed 18 / requirements 106 / pending 14`；正式只推代码 | `rounds/round-9/test-report.md` §3 |
| 版本 | 测试 v52→v53（提示上移），测试部署 @53；正式 v5，正式部署 @5；仅改 `ConstantsUi.js`、`js_kanban.html`、`css_main.html` | `clasp deployments` |

## 20. Round 10 需求标题可编辑（2026-12-18，测试部署 @55 / 正式部署 @6）

主人确认权限：未归档允许管理员 + 技术组 + 业务（仅自己的需求）；已归档允许管理员。详见 `rounds/round-10/`。

| 项 | 结论 | 证据 |
|---|---|---|
| 未归档标题 | 抽屉最上方新增 Project Name 输入；`EDIT_NAME` 加入 `TECH_ACTIONS` / `BIZ_ACTIONS` / `OWN_ONLY_ACTIONS`；`WRITE_KIND.NAME` 必填 + 500 字；保存后 OP List C 列与本地卡片/抽屉头/时间轴同步 | `rounds/round-10/test-report.md` §2；`[TEST]` 6653 改标题后 OP List C49 实际写入，全空格被拦截「Project Name 必填」 |
| 已归档标题 | `ARCHIVED_FIELD_KEYS.NAME` + `ArchivedWrite` 校验 + 归档抽屉输入；仅管理员可改；保存后 Closed OP C 列同步 | `rounds/round-10/test-report.md` §3；Closed OP 空白行 [TEST] 99001 标题修改写入 C738，已清空 |
| 权限 | 服务端 `personalizeBoard_` 计算 `canEditName`：已归档仅 `visitor.isAdmin`，未归档 `canActOnItem_(EDIT_NAME, owner)`；保存接口继续服务端鉴权 | `rounds/round-10/test-report.md` §4（业务/技术未切账号实测，代码路径核对） |
| 数据安全 | 测试副本新建 [TEST] 行并删除；Closed OP 空白行写入后清空；编号计数器还原 6652；删日志 5 行；搜索 6653/99001/Round10 为 0；测试快照恢复 `displayed 18 / requirements 106 / closedDisplayed 0 / pending 14`；正式只推代码 | `rounds/round-10/test-report.md` §5；测前备份 `1hlvYY...`、`1Z1v5t...` |
| 版本 | 测试 v54→v55（归档提示文案），测试部署 @55；正式 v6，正式部署 @6；改 10 个文件（`ConstantsWrite.js`、`WriteSupport.js`、`BoardData.js`、`ConstantsUiWrite.js`、`ConstantsUx3.js`、`ConstantsUiUx3.js`、`js_dialogs.html`、`js_drawer_save.html`、`js_archived.html`、`ArchivedWrite.js`） | `clasp deployments` |

## 21. Round 11 UI 升级 P0 设计 Token 地基（测试 @58 / 正式 v7 @7）

依据 `rounds/round-8/ui-refresh-proposal.md` 第 4/8/9 节，本轮只做 P0，不动 DOM / JS / 后端。详见 `rounds/round-11/`。

| 项 | 结论 | 证据 |
|---|---|---|
| Token 注入 | `css_main.html` 新增品牌/主操作、冷灰中性色阶、四套语义色、状态色 `--st-1..6/--st-closed`、圆角/阴影/Z-index、字体/动效 `--focus-ring`；U12/U13 旧变量名保留并映射到新 Token | `rounds/round-11/impl-log.md` §1 |
| 硬编码映射 | 表面/边框/文字/语义胶囊/看板默认色/风险提示/弹窗/时间轴网格与浮层等基础色值映射到 Token；时间轴条块状态色、日历标签、品牌红激活态等留给后续阶段 | `rounds/round-11/impl-log.md` §2 |
| 五态基础 | 全局 `:focus-visible` 焦点环、`.is-selected`、`:disabled`、按钮 `.is-saving` 圆环、`.tnum/.num`；`body` 用 `--font-sans` + `tabular-nums`；`css_brand.html` 焦点环/ hover 阴影改用 Token | `rounds/round-11/impl-log.md` §3-4 |
| 验证 | `<style>` 标签完整、花括号平衡；测试部署 @56 → @58；回读测试项目/正式项目哈希与本地一致；正式 v7 / @7 已发布，页面只读验证 0 error、无测试徽章、时间轴/看板/风险清单计数正常 | `rounds/round-11/test-report.md` |
| 拖拽修复（v57→v58） | 状态看板拖动实时高亮目标列（原生 dragover + `--col-active`）：有卡片列显示「松手改为 X」、空窄列实线框 + 竖排「松手」；已归档卡片管理员可拖（1–5 确认后 `apiReopenArchived` 重新打开、6–8 `apiUpdateArchivedStatus` 改 Closed OP 状态、9.Hold 提示不支持）；非管理员/无编号立即 toast。测试 `[TEST]` 行 6653 / 99001 全流程通过并清理；正式已随 v7 / @7 发布（只读验证通过，未写正式表） | `rounds/round-11/test-report.md` 补充测试、`rounds/round-11/impl-log.md` §6 |

## 22. Round 12 UI 升级 P1 全局壳层与加载态（测试 @60，正式未推）

依据 `rounds/round-8/ui-refresh-proposal.md` §5.1 / §6 / §8 / §9，本轮只做 P1，不改后端、写回与权限模型。详见 `rounds/round-12/`。

| 项 | 结论 | 证据 |
|---|---|---|
| 页头 | 顶部品牌红细条 2px；中部环境胶囊 `CN 今天 12/18（五） · 周期 12/15–1/9`，完整时区说明在 `#hdr-meta.title` Tooltip；`＋ 新增需求` 主操作蓝实心、`日历` 白底描边次级、`手动排序/批量处理终态/设置` 收进 `管理 ▾` 下拉（外部点击/Esc 关闭，权限与命令不变，无管理动作角色不渲染下拉与多余分隔线）；铃铛/用户/更新时间用 1px 分隔线分组；1440 单行 52px、1024 折两行 84px（行距 8px）无横向溢出 | `rounds/round-12/test-report.md` §2-§4；截图已逐张查看 |
| Tab | 激活态文字与下划线改 `--blue`（含设置弹窗 `.set-tab.on`）；普通计数 `--surface-3` 灰胶囊；风险清单 >0 保持 `--danger-bg`/`--danger-text` 红胶囊；四 Tab 切换正常 | `rounds/round-12/test-report.md` §2 |
| 筛选栏 | 白底卡片条（`--surface` + 1px 边框 + `--shadow-xs`，最大化模式重置为透明）；控件高 30px、label 12px；非「全部」/勾选 Adhoc `is-active` 浅蓝高亮；右侧出现 `.filter-reset` 文字按钮「重置筛选」，点击恢复全部并消失 | `rounds/round-12/test-report.md` §2 |
| 加载态 | 加载遮罩白卡 + 20px 蓝色 Spinner +「正在读取表格…」；骨架屏 `.sk-note` 纯 CSS 旋转圆环 + 原有呼吸块；`prefers-reduced-motion` 关闭动画 | `rounds/round-12/test-report.md` §2、`rounds/round-12/impl-log.md` §4 |
| 权限显隐 | 测试页临时替换 `OB.visitor.actions` 模拟：管理员见新增/日历/管理；技术只见新增；业务无按钮且首分隔线隐藏；模拟后恢复 | `rounds/round-12/test-report.md` §4 |
| 验证与数据安全 | 静态 `checked 70 bad 0`；测试 v59→v60，回读哈希 77 个文件一致；控制台 0 error；数据基线 `displayed 16 / requirements 104 / closedDisplayed 2` 未变、无 `[TEST]` 残留、未写测试表；正式未推（仍 v7 / @7） | `rounds/round-12/test-report.md` §1、§5 |

## 23. Round 13 P1 筛选条紧凑化 + P2 时间轴与状态看板（测试 @65，正式未推）

依据主人反馈「筛选栏相比之前浪费空间」与 `rounds/round-8/ui-refresh-proposal.md` §5.2 / §5.3。详见 `rounds/round-13/`。

| 项 | 结论 | 证据 |
|---|---|---|
| P1 筛选条紧凑化 | 去掉卡片外边距/圆角/阴影与左右内缩，改回贴住标签页的整宽紧凑白条：`margin:0; padding:4px 24px; border-bottom:1px solid var(--line)`，label `height:30px; padding:0 4px`，`.is-active` 用 `inset` 阴影边框不抖动，gap `6px 10px`；总高约 39px（旧版约 39px，之前卡片版约 52px + 12px margin） | `rounds/round-13/plan.md` §1、`impl-log.md` §1、`test-report.md` §2 |
| P2 时间轴 | 分段控件浅灰槽+白底蓝字选中；周卡片白底+本周 1.5px 蓝描边/蓝胶囊/4px 进度条/0 天弱化；泳道负载单行等宽（>5 周 8px 热力条）；固定列 `--surface-2`+`--shadow-sticky`；本周粉红底移除、仅当天红圆点白字；今天线 0.55；条块不透明实色浅底（实线 16%/虚线 8%）+1px 同色描边+左 3px 状态条+圆角+`--z-bar`；`‹/›` 柔和截断角标；归档完成点 24px 胶囊 max 360 省略；待排期紧凑 | `rounds/round-13/impl-log.md` §2、`test-report.md` §2 |
| P2 状态看板 | hint 紧凑；`--surface-2` 槽底列+3px 状态顶条；空列 54px 浅底虚线 Rail、`text-orientation:mixed`、点击列头手动展开/收起且不随 Hover 拉宽；卡片去左侧状态粗边、顶行左右分组、标题 2 行截断、空日期不渲染、人天右下浅灰胶囊、Adhoc 柔和浅红胶囊 | `rounds/round-13/impl-log.md` §3、`test-report.md` §2 |
| 验证与发布 | 静态 `checked 70 bad 0`、`include_` 32、CSS 标签/花括号通过；测试 v61–v65，回读 77 个文件 SHA256 changed 0；未改后端/写回/权限/拖拽；正式未推仍 v7 / @7；本轮 Playwright MCP 不可用、browser_use 被 Google 登录拦截，**真实浏览器走查未完成**，待主人核对 @65 | `rounds/round-13/test-report.md` §1–§3 |

## 24. Round 14 状态看板拖动反馈修复（测试 @66，正式未推）

主人反馈「P2 改动后状态看板拖动时的动态反馈不如上一版」。详见 `rounds/round-14/`。

| 项 | 结论 | 证据 |
|---|---|---|
| 目标列高亮发灰/闪烁 | P2 把 `.kcol` 底改为 `--surface-2` 实色，但 `--col-active` 仍为半透明 `rgba`；改为 `hexTint_` 不透明混白浅色（非空 14%、空列 22%） | `rounds/round-14/impl-log.md`、`test-report.md` |
| 拖动卡片微倾角与状态色 | 新增高优先级 `.kcol .kcard.drag-ghost` 与 `:hover`：`opacity .62`、蓝浅底、`transform: rotate(1.2deg) translateY(-1px)`、`transition:none`、`--shadow-md` + `inset 3px 0 0 var(--col-color)` 状态色左边条 | 同上 |
| 验证与发布 | 静态 `checked 70 bad 0`；测试 v66 回读 77 文件哈希 0 diff；拖拽/保存/权限未改；未推正式（仍 v7 / @7）；浏览器工具本轮不可用，待主人拖动实测 @66 | `rounds/round-14/test-report.md` |

## 25. Round 15 恢复状态看板彩色列/空列视觉（测试 @67，正式未推）

主人贴出旧版空列截图并要求「截图中之前的功能 效果要好看」，只改视觉不改功能。详见 `rounds/round-15/`。

| 项 | 结论 | 证据 |
|---|---|---|
| 列与空列恢复状态色 | `.kcol`/`.kcol.is-empty` 恢复 `--col-bg` 状态浅底 + `--col-border` 状态色实线框 + 3px 顶条；列头状态名与白底计数胶囊恢复状态色；空列 `.klist` 恢复状态色虚线框 + 白底半透与 hover 白底反馈；`.empty` 竖排文字恢复状态色（仍 mixed） | `rounds/round-15/impl-log.md`、`test-report.md` |
| 保留项 | 白卡、圆角、mixed 竖排（Hold 不拆字母）、点击空白列头展开/收起、拖拽目标不透明浅底、拖动卡片微倾角与状态色左侧条均保留 | 同上 |
| 验证与发布 | 只改 `css_main.html`；静态 `checked 70 bad 0`；测试 v67 回读 77 文件哈希 0 diff；未推正式仍 v7 / @7；浏览器工具不可用待主人刷新 @67 对照截图；Gemini MCP 两次 agy 报错未产出提示词，由当前 agent 直接恢复 | `rounds/round-15/test-report.md` §未完成 |

## 26. Round 16 P3 风险清单与例会视觉精修（测试 @68，正式未推）

按提案 §5.4/§5.5 只改显示效果，不改点击/权限/写回/接口；Gemini MCP 仍报 agy 解析错误。详见 `rounds/round-16/`。

| 项 | 结论 | 证据 |
|---|---|---|
| 风险清单 | 汇总条「共 X 项风险 · Y 项数据问题」始终显示；风险组按逾期/超载→其他→数据问题排序；状态胶囊改柔和浅底+浅描边+深字；`risk-list` 顶对齐；说明列 min-width 220px；数据表名称 max-width 340px；表格数值等宽、行 hover、空状态 ✓ 圆标 | `rounds/round-16/impl-log.md` §1-4、`test-report.md` |
| 例会 | 三栏 `max-height:280px` 内部滚动；空状态虚线框+○；变更记录操作人去 `@yamibuy.com` 后缀（新常量 `MEETING_EMAIL_SUFFIX`）；`W1` 当周表头浅蓝；chip/计划表 Token 化；`@media print` 打印样式 | 同上 |
| 验证与发布 | 改 5 个文件；静态 `checked 70 bad 0`；测试 v68 回读 77 文件哈希 0 diff；未推正式仍 v7 / @7；浏览器工具不可用待主人验收 @68 | `rounds/round-16/test-report.md` |

## 27. Round 17 Gemini 网页版多 UI 走查落地 + 空列竖排编号直立（测试 @73，正式未推）

主人要求用 gemini-web 在多 UI 上检查并出改进提示词、交到这边执行、只改效果不改功能，并指出空列「数字标记还是躺着的」。详见 `rounds/round-17/`。

| 项 | 结论 | 证据 |
|---|---|---|
| Gemini 网页版走查 | 新 `playwright-gemini` 浏览器未登录 Google；按 skill 兜底用共用 playwright 已登录 Gemini 网页版（William He Pro），上传 kanban/timeline/risk/meeting 4 张截图，取回诊断与执行提示词（会话 `f4c7b285f8b8cf1e`） | `rounds/round-17/plan.md`、`impl-log.md` §1 |
| 空列竖排编号 | `js_kanban` 将 `1.`/`2.` 包成 `.rail-num`，CSS `text-combine-upright: all`；真实浏览器 computed `webkitTextCombine: horizontal`、rect `16×12`，编号直立横排；中文竖排与 Hold 整词旋转保留 | `rounds/round-17/test-report.md` |
| 视觉精修落地 | 空列 padding/虚线区、卡片间距/人天胶囊；风险表固定列宽修复双栏截断与表头重叠（`scrollWidth==clientWidth`、`headerOverlap:false`、说明单行 `[177]`）；绿色 0 胶囊降噪；例会空态卡片轻量、W1 表头蓝线+极淡列底；期间修正 padding 溢出、超载卡误套列宽、说明列差 3px 孤字 3 个问题 | `rounds/round-17/impl-log.md` §2-3 |
| 红线与发布 | 只改 `css_main.html`/`js_kanban.html`/`js_admin_load.html`/`js_meeting.html` 展示层；未动事件/权限/接口/写回/拖拽；v73 浏览器 0 error；未写表格；未推正式仍 v7 @7 | `rounds/round-17/review.md` |

## 28. Round 18 泳道负载恢复「日期 + 百分比」（测试 @74，正式未推）

主人反馈 P2 改成纯颜色热力条不直观，要求 Gemini 分析后修改。详见 `rounds/round-18/`。

| 项 | 结论 | 证据 |
|---|---|---|
| Gemini 网页版分析 | 同会话 `f4c7b285f8b8cf1e` 上传旧版圆角块与新版热力条两张截图，推荐方案 A：等宽紧凑网格 + 永远直接显示日期/百分比 + 分档列数（≤5 按周数、6–8 4 列、≥9 5 列紧凑）；回答存 `C:\Users\Willi\rounds\round-17\gemini-load-answer.txt` | `rounds/round-18/plan.md`、`impl-log.md` |
| 实现 | `js_admin_load` 去掉 `is-dense`，按周数设 `--load-cols` 与 `is-compact`；`css_admin` `.lane-load` 改等宽 Grid，`.ld` 恢复日期+百分比圆角块与绿/黄/红/灰 Token 色，⚠ 改右上角绝对定位；新增 `.is-compact` 仅收紧字号（9/9.5px）不隐藏数值 | `rounds/round-18/impl-log.md` |
| 验证与发布 | 浏览器实测：默认 7 周 4 列（80×29）、8 周 4 列、季度 12 周 5 列紧凑（64×26），均 0 块内溢出 / 0 error，日期 `<small>` 可见；截图 `timeline-load-v74.png` 已查看；只改展示层，未推正式仍 v7 @7 | `rounds/round-18/test-report.md` |

## 29. Round 19 泳道负载改老版紧凑风格 + 固定 48px 等宽块（测试 @75，正式未推）

主人反馈 v74 的 80px 块太占地方，希望结合老版紧凑风格与统一等宽、预留百分比最多 3 位数。详见 `rounds/round-19/`。

| 项 | 结论 | 证据 |
|---|---|---|
| Gemini 网页版分析 | 同会话 `f4c7b285f8b8cf1e` 上传老版紧凑块与 v74 过宽 Grid 两张截图，建议固定 48px + `repeat(auto-fill, 48px)` + justify start，gap 4px、padding 3px 2px、圆角 6px、日期 9.5px、百分比 11px，无需季度紧凑态；回答存 `C:\Users\Willi\rounds\round-17\gemini-load-answer2.txt` | `rounds/round-19/plan.md`、`impl-log.md` |
| 实现 | `css_admin` `.lane-load` 改 `repeat(auto-fill, 48px)`，`.ld` 固定宽 48px、padding 3px 2px、radius 6px，日期 9.5 / 百分比 11px；`js_admin_load` 去掉按周数列数与 `is-compact` 分支 | `rounds/round-19/impl-log.md` |
| 验证与发布 | 浏览器实测：4 周 1 行、8 周 2 行、季度 12 周 2 行，均 48×33、容器 330、每行 6 列、0 溢出 / 0 error；截图 `timeline-load-v75.png` 已查看；未推正式仍 v7 @7 | `rounds/round-19/test-report.md` |

## 30. Round 20 泳道负载块再收紧内间距/行距（测试 @76，正式未推）

主人反馈 v75 仍偏高，要求更紧凑矮一些、保持等宽不错位。详见 `rounds/round-20/`。

| 项 | 结论 | 证据 |
|---|---|---|
| 实现 | 只改 `css_admin.html`：`.lane-load` gap 4→3px、margin-top 6→4px；`.ld` padding 3px 2px→1.5px 2px、line-height 1.15→1.08；`.ld small` 1.08；`.ld b` 1.08、margin-top 0；列宽仍 `repeat(auto-fill, 48px)` 固定 48px | `rounds/round-20/impl-log.md` |
| 验证与发布 | 浏览器实测 4 周 / 8 周 / 季度均 48×27.1（原 33）、每行 6 个、`badW=0`、`overflow=0`、0 error，同周纵向对齐；截图 `timeline-load-v76-quarter.png` 已查看；未写表格；未推正式仍 v7 @7 | `rounds/round-20/test-report.md` |

## 31. Round 21 泳道负载块宽度收缩到 40px（测试 @77，正式未推）

主人要求「在保障对齐的情况下，宽度继续收缩，要紧凑」。详见 `rounds/round-21/`。

| 项 | 结论 | 证据 |
|---|---|---|
| 实现 | 只改 `css_admin.html`：`.lane-load` 列宽与 `.ld` 宽度 48→40px；gap 3px、padding 1.5px 2px、行高、字号、颜色不变 | `rounds/round-21/impl-log.md` |
| 验证与发布 | 浏览器实测 4 周 7 单行、8 周 7+1、季度 7+5，块 40×27.1、每行 7 个、`badW=0`、`overflow=0`、裁切 0、0 error；截图 `timeline-load-v77-quarter.png` 已查看；未写表格；未推正式仍 v7 @7 | `rounds/round-21/test-report.md` |

## 32. Round 22 窄条块文字直接溢出显示、去掉白色附加块（测试 @78，正式未推）

主人反馈窄条块旁的白色标签块不好，要求「可以直接在过窄的需求条上，展示文字，超出来即可……不要太长超出屏幕或者影响其它功能即可」。详见 `rounds/round-22/`。

| 项 | 结论 | 证据 |
|---|---|---|
| 样式 | `css_main.html` `.bar-out` 去掉白底/边框/阴影/padding，改透明文字直接写在条块上（`left:0; color:inherit`），`.out-left` 改 `right:0` 向左溢出 | `rounds/round-22/impl-log.md` |
| 定位 | `js_timeline.html` `placeOutLabels_` 去掉邻近条块避让，按可视面板左右剩余空间选方向，`maxWidth = min(剩余, OUT_LABEL_MAX_PX=170px)`；删除 `OUT_LABEL_GAP_PX`；`js_timeline_items.html` 更新注释 | 同上 |
| 验证与发布 | 浏览器实测 8 周视图 3 处窄条块直接显示文字、`background: transparent`、`border: 0`、`white=0`、越界 0、0 error；移到右边缘后 5 处自动 `out-left` 且仍在面板内；截图 `timeline-inline-label-v78.png` 已查看；未写表格；未推正式仍 v7 @7 | `rounds/round-22/test-report.md` |

## 33. Round 23 四项交互优化（测试 @82，正式未推）

主人提出 4 项交互优化，要求先分析代码再交 Gemini（选最适合模型 + 思考等级最高）分析完善。使用 Gemini 网页版 `f4c7b285f8b8cf1e`，模式 Carbon（代码和复杂工作）+ 思考等级 高（超级详尽），答复存 `rounds/round-23/gemini-answer.txt`。

| 项 | 结论 | 证据 |
|---|---|---|
| 1 短条块点击后文字 | 根因：vis 选中替换 `.it` 节点且不触发 changed，`.bar-out` 类丢失。新增 MutationObserver（`js_item_refresh.html` 仅监听 `.vis-item` 内 childList）→ `scheduleUpdateEdges()`（rAF 合并 `pinPointLabels + updateEdges`），并在 `openItemCard/closeItemCard/showDrawerFor/closeDrawer`、拖动 `callback(null)`、hover 选中处补触发。v82 实测卡片开着/关闭后 `.it` 保留 `text-off out-right show-out`、`.bar-out` visible 170px | `rounds/round-23/impl-log.md`、`test-report.md` |
| 2 铃铛角标 | `css_admin.html` flex 居中 + 16px 正圆 + 外扩 2px 白环；`ConstantsUiAdmin` 加阈值常量；`formatBellBadge()`：1–9 `is-single`、10–99 `is-double`、≥100 `99+` `is-overflow`；title/aria 写真实数量。实测 1/9=16×16、10/99=21×16、100/999=26×16，文字中心偏差 ≤0.25px；0 不显示 | `rounds/round-23/test-report.md` |
| 3 顶部吸顶 | `css_main.html` topbar/tabs/filterbar 桌面 sticky（0/52/96），滚动阈值挂 `is-page-scrolled` 渐显阴影；≤1180px/≤680px topbar 退回 relative；`body.tl-max` 强制 filterbar static 且 scroll-padding 0；新增 `js_sticky.html`（高度同步 ResizeObserver、滚动 rAF、页签滚动记忆、弹层收起、铃铛面板）；`switchTab`、`afterMaximizeChanged`、帮助/日历弹层接入。实测滚动 320 三层停 0/52/96，最大化无空白吸顶条、退出恢复 135，切页签恢复 320，风险页同样吸顶 | `rounds/round-23/impl-log.md`、`test-report.md` |
| 4 图例 / 使用说明 | 新增 `js_legend.html`：图例 4 组（排期条状态/风险与节点/产能与负载/周期与日历）、真实 `--st-1..6` 微缩条块、逾期框/缓冲/负载四色/泳道底色/⚠、标题栏+关闭、`#tl-legend-cal-slot` 追加日历例外；修正终态文案（去掉不上看板的 9 Hold，Closed OP 保留）；使用说明改 4 组（Browse/条块/负载/日历），补季度、最大化、周卡片按钮、负载下钻、修正 Ctrl+滚轮（删不支持的 ⌘）；两弹层统一标题栏/关闭/Esc/互斥/视口夹取，帮助/日历打开后页面滚动超 24px 自动收起。实测图例 680×366、帮助 440×447 均在视口内；Esc 在最大化下先关图例再退出最大化；模拟日历例外 `放假 12/25` 渲染正常；console 0 error | `rounds/round-23/test-report.md` |
| 发布 | `clasp push -f` Pushed 80 files → `clasp version v79/v80/v81/v82` → `clasp deploy -i <测试部署> -V 82`；静态检查 `checked 73 bad 0`；未写表格；未推正式仍 v7 @7 | `rounds/round-23/impl-log.md` |

## 34. Round 24 恢复「今天」红色虚线（测试 @83，正式未推）

主人反馈今天红线不见了。今天 12/20 是周日，默认视图隐藏周末，今天线 x=704 与 12/22 周分隔线 `.wk-line`（z-index 1）重合；`.vis-custom-time.board-today` 自初始版本 `z-index:0`，被周分隔线盖住（v79–v82 未改此处）。详见 `rounds/round-24/`。

| 项 | 结论 | 证据 |
|---|---|---|
| 修改 | `css_main.html`：`--z-today: 8→4`；`.vis-custom-time.board-today` 改 `z-index: var(--z-today)`（高于网格/周线 1、低于条块 5），加注释 | `rounds/round-24/impl-log.md` |
| 验证与发布 | v83 实测 today rect x=704 h=488、border 2px dashed red、z-index=4；截图 `today-fixed-v83.png` 已查看，红线在周分隔线位置可见；console 0 error；只改 CSS 未写表格；未推正式仍 v7 @7 | `rounds/round-24/test-report.md` |

## 35. Round 25 今天落在隐藏列时的直观视觉 + 一键展开（测试 @84，正式未推）

主人问「红色虚线和底线叠一起时不好识别，有什么刚好的交互吗」。详见 `rounds/round-25/`。

| 项 | 结论 | 证据 |
|---|---|---|
| 视觉 | `css_main.html`：`is-hidden-day` 时 `.board-today` 改 3px 红实线 + 左右白描边；胶囊白描边、hover 提亮、可点；普通日期保持原虚线 | `rounds/round-25/impl-log.md` |
| 交互 | 新增 `js_today.html`：`isTodayColumnHidden()` 判断今天落在隐藏周日/周一（`!VS.showAllDates`、`HIDDEN_WEEKDAYS`、`CAL.extra` 无今日）；隐藏态胶囊 `今天 12/20（日） · 点击显示`、title、role=button；点击复用工具栏 `all-dates-switch` 开关展开今日列；取消勾选自动恢复隐藏提示；`renderTimeline` 每次同步；`ConstantsUiUx3` 加文案与帮助一条 | 同上 |
| 验证与发布 | v84 实测隐藏态 class `is-hidden-day`、border `3px solid red`、白 shadow、胶囊 159×23 可点；真实点击后 `VS.showAllDates=true`、checkbox 勾选、红线 x 704→682 进周日列、恢复 `2px dashed`、胶囊回 `今天 12/20`；取消勾选回到隐藏提示；截图 `v84-today-hidden-label.png`、`v84-today-revealed.png` 已查看；0 error；未写表格；未推正式仍 v7 @7 | `rounds/round-25/test-report.md` |

## 36. Round 26 正式环境发布 v8（@7 → @8）

主人确认「对比后推送并发布正式环境」。详见 `rounds/round-26/`。

| 项 | 结论 | 证据 |
|---|---|---|
| 发布前对比 | 正式线上源码与 git `c633afc`（正式 v7）逐文件一致（`PROD MATCHES c633afc (v7) EXACTLY`），无正式漂移/独有文件；差异仅为测试 @84 已验收改动 | `rounds/round-26/test-report.md` |
| 发布 | `clasp -P .clasp.prod.json push -f`（81 文件）→ `version "v8: ..."`（Created version 8）→ `deploy -i <正式部署> -V 8`（@8）；未新建部署、未动「PD 看板 应用」 | `rounds/round-26/impl-log.md` |
| 验证 | 回读正式项目 81 文件与本地哈希一致（`PROD REMOTE MATCHES LOCAL`）；正式入口只读打开标题 Ops Board、tabs 108/108/9/例会、新版视觉与 `syncTodayMarker` 生效、console 0 error、截图 `prod-v8-check.png` 已查看；未写正式表 | `rounds/round-26/test-report.md` |

## 37. Round 27 两日窄条块也显示完整溢出标题（测试 @86，正式仍 v8 @8）

主人截图反馈「占一个日期的标题出来了，占两个日期的标题没有展示出来」。详见 `rounds/round-27/`。

| 项 | 结论 | 证据 |
|---|---|---|
| 根因与修改 | `outLabelNeeded_()` 原来只在 `BAR_FIT.NONE/PILL_ONLY` 返回 true；两日条块 `BAR_FIT.OP_ONLY` 不加外侧标签，内部只剩 `OP-4…`。`js_timeline.html` 条件加入 `BAR_FIT.OP_ONLY` | `rounds/round-27/impl-log.md` |
| 验证与发布 | v86 实测两日条块 `OP-41622 APP 升级…` boxW 63 → `nm-off out-right show-out`、外侧完整文字宽 170px、在面板内；`nm-off/text-off` 未显示 0、越界 0、刷新后 0 error；截图 `v86-two-day-title.png` 已查看；只改前端渲染，未写表格；正式仍 v8 @8 | `rounds/round-27/test-report.md` |

## 38. Round 28 标题 lockup 精修 + 克制的动效与大米小米吉祥物（测试 @90，正式已发 v9 @9）

主人要求「文案更精致、结合公司吉祥物大米/小米做克制动效、实用性优先、不要花哨、功能不受影响」。用 Gemini 网页版分析后只改展示层。详见 `rounds/round-28/`（含 `gemini-answer.txt`，Carbon 高）。

| 项 | 结论 | 证据 |
|---|---|---|
| 标题与页头 | `css_brand.html` + `js_main.renderHeader` + `js_delight.obRenderBoardTitle`：单行锁定 logo 32px +「YAMI 亚米」前缀 + 斜分隔线 +「Ops × Tech 看板」（15px/700/#111827、× 品牌红、看板 12.5px 灰）+ 测试胶囊；环境胶囊 CN 小标签；≤1180px 隐藏前缀/分隔线；`hdr-title` 文本仍严格等于 `BOARD_NAME` | `rounds/round-28/impl-log.md` |
| 吉祥物与素材 | 新增 `css_mascots.html`（5 张压缩 WebP data URI，base64 约 28KB，纯 ASCII 由脚本生成）；页头值班小米 24px（空闲 12s 偶尔歪头、Hover 致意、同步持续微摆）、冷启动 3D 大米推车、完成举旗小米、筛选空状态 Dami 站立、风险全清 Dami 抱心 | 同上 |
| 动效与克制 | 新增 `css_delight.html`/`js_delight.html`：Tab 底线 0.18s 滑动；视图 160ms 方向微进场并在 animationend 清理；顶部 2px 红条流光 + 完成绿点 2.4s；骨架两段式文案（1.8s 切换）+ 3s 进度条 + 重播；完成轻庆祝（`obBecameDone` 仅非 DONE→DONE；轮换/加急/当日第 3 项起「今日第 N 项收官」；12 粒彩屑、15s 连击减半为 6、1.4s 清 DOM）；`prefers-reduced-motion` 全关、空闲无常驻循环 | `rounds/round-28/test-report.md` |
| 功能隔离 | 只改提示与样式：`showToast` 第 4 参数可选；写回钩子在 `js_write.saveField`、`js_kanban.saveArchivedStatusCard_`、`js_drawer_save.saveDrawer/afterDrawerSaved`，归档确认/关闭抽屉/失败回退/冲突逻辑未改 | `rounds/round-28/review.md` |
| 验证与发布 | 静态 `checked 75 bad 0`、`index include count: 39`；测试部署 **@90**；v90 实测标题/底线与切换类名清理/同步态/骨架两段与重播/庆祝文案与彩屑数/四视图内容/1100 窄屏 0 溢出/全新加载 0 error；截图 `v88-header-zoom.png`、`v88-header-right.png`、`v88-skeleton.png`、`v90-celebrate-zoom.png`、`v90-timeline-final.png` 已逐张查看；全程只读未写表；主人确认后已发布**正式 v9 @9**：发前克隆正式线上与 `44ea199` 源码基线 81/81 完全一致，push 后克隆 84/84 与本地 `src/` 一致，固定正式部署更新到 @9（「PD 看板 应用」未动），正式 `?v=9` 只读验证标题/值班小米/底线/四视图/0 error，截图 `prod-v9.png` 已查看 | `rounds/round-28/test-report.md` |

## 39. Round 29 大米小米可动矢量骨骼（测试 @98，正式仍 v9 @9 未推）

主人补充官方线稿（小米 4 张、大米 3 张 + 3D 渲染）并要求「人物活起来、四肢都可以动」，核心主功能与性能不受影响。详见 `rounds/round-29/`。

| 项 | 结论 | 证据 |
|---|---|---|
| 可动骨骼 | 新增 `js_mascot_rig.html`：按线稿重绘 Xiaomi（圆团子 + 小尖 + 红围巾 + X. 方标 + 短手短腿）与 Dami（梨形身 + 红围裙背带 + 白前兜红圆标 + 虚线缝线 + 长臂短腿），部件化 `char/armL/armR/legL/legR/face/eyeL/eyeR/flag/flagCloth`；`mascotApplyPose_` 按帧写 transform、眨眼 `ry`、`is-happy` 笑眼、`is-open` 张嘴、按左手坐标跟随的小红旗与旗面飘动 | `rounds/round-29/impl-log.md` |
| 四处舞台 | 页头 38px 小米：指针跟随（眼神 + 同侧抬手 + 3D 倾斜）、点击跳跃（双臂 97° 举起 + 踢腿 + 笑眼张嘴 + 3D 翻转）、18–32s 歪头挥手眨眼、同步双臂交替挥动 + 小跳 + 光环、落地回弹；欢迎 150px 近景挥手眨眼张嘴问候 → 双臂张开飞行 + 双腿后飘 → 落位页头；加载 86px 大米原地迈步（腿 ±24°、臂反相摆、轻颠、阴影缩放）+ Canvas 尘粒；庆祝举旗小米（左手举旗、右手挥舞、踢腿、旗面飘动，减弱动效静态举旗） | `rounds/round-29/test-report.md` |
| 性能与降级 | 共享 rAF 调度不变：所有动作结束后 `raf=0 / tasks=0`；纯内联 SVG 零外链零新库；删除未用的 `--mascot-xiaomi-3d-hi` / `--mascot-xiaomi-3d-full`（50.1KB→27.4KB）；`prefers-reduced-motion` 下不播欢迎、不写姿态、不唤醒 rAF；700 宽 `overflowX=0` 且跳过欢迎；四标签计数与四视图切换正常，Console 0 error；全页 DOM 513 节点 | `rounds/round-29/test-report.md` |
| 验证与发布 | 静态 `checked 78 bad 0`、`index include count: 43`；测试部署 @95→@96→@98（v98 资源精简回读确认 hi/full 变量为 0）；截图 `v96-hdr-zoom.png`、`v95-welcome-greet(-zoom).png`、`v95-welcome-fly(-zoom).png`、`v96-loader(-zoom).png`、`v95-cheer(-zoom).png`、`v96-page.png` 已逐张查看；全程只读未写表格；正式未推，仍 v9 @9 | `rounds/round-29/test-report.md` |

## 40. Round 30 修复空白环境胶囊占位（测试 @99，正式未推）

| 项 | 结论 | 证据 |
|---|---|---|
| 问题与根因 | 正式环境 `ENV_BADGE` 为空，但 `css_brand.html` 的 `.brand .env-badge` 后加载且与 `.env-badge:empty` 同优先级，覆盖了隐藏规则，导致标题后出现空的橙黄色圆角小块 | `rounds/round-30/plan.md` |
| 修复 | `css_brand.html` 选择器改为 `.brand .env-badge:not(:empty)`，仅在有文案时应用胶囊样式；空文案走 `display:none` | `rounds/round-30/impl-log.md` |
| 验证 | 测试环境「测试」胶囊 36×20 正常；模拟空文案后 `display:none`、0×0，截图无橙黄块；Console 0 error；截图 `v99-header-zoom.png`、`v99-header-empty-zoom.png` 已查看 | `rounds/round-30/test-report.md` |

## 41. Round 31 官方 3D 形象 + 顶部局部背景欢迎（测试 @103，正式未推）

主人推翻 Round 29 手绘骨骼（失真、粗糙），要求官方形象 3D 细腻化、欢迎改为顶部带状区域的嵌入背景动画、只要局部效果不影响主功能。详见 `rounds/round-31/`。

| 项 | 结论 | 证据 |
|---|---|---|
| 3D 形象 | Gemini 网页版（会话 `9d57929916836c9f`）以官方线稿 + 官方 3D 渲染为参考生成 3 张 3D 软胶渲染（挥手 / 飞行 / 举旗），色度键抠图去绿溢色后与既有 3D 大米推车压成 WebP 内联（10/9/11/19KB，css 68KB）；删除 `js_mascot_rig.html` 与全部手绘形状；旧变量回读 0、`.rig` 节点 0 | `rounds/round-31/impl-log.md` |
| 顶部局部背景欢迎 | 仅覆盖页头+标签栏+筛选栏（1440 实测带高 147px）：极光渐变 + 扫光 + 星点 + 3D 飞行小米（p0 907,97 → p3 1221,25.5）沿贝塞尔弧线飞向页头 + 玻璃问候气泡（left 953/top 55）；落位触发页头回弹，2.38s 后 DOM 清理、`raf=0/tasks=0`；`pointer-events:none` 不挡操作，起点在右侧留白不遮筛选控件 | `rounds/round-31/test-report.md` |
| 页头与其它局部动效 | 页头 42px 3D 小米：点击 360° 翻转跳跃（按帧实测 `rotateY 69°/-20px`，1.4s 后 `raf=0`）、指针倾斜 17° + 高光跟随、同步光环/轻摆、落位回弹；加载 3D 大米推车滑行 + 尘粒；庆祝 3D 举旗小米 3D 跃出 + Canvas 彩屑；全屏动画播完自动销毁 | `rounds/round-31/test-report.md` |
| 降级与隔离 | `reduce` 下欢迎 `display:none`、点击/同步不唤醒 rAF、庆祝无画布；700 宽 `overflowX=0` 且跳过欢迎；四标签计数/视图正常；Console 0 error；只改 5 个展示层文件，未动数据/写回/权限逻辑 | `rounds/round-31/review.md` |
| 验证与发布 | 静态 `checked 77 bad 0`、`index include count: 42`；测试部署 @101→@102→@103；截图 `v102-header-zoom.png`、`v103-greet(-zoom).png`、`v103-fly(-zoom).png`、`v102-loader(-zoom).png`、`v102-cheer(-zoom).png` 已逐张查看；只读未写表格；正式未推，仍 v9 @9 | `rounds/round-31/test-report.md` |

## 42. Round 32 吉祥物眨眼 / 挥手 / 快跑帧动画（测试 @106，正式未推）

| 项 | 结论 | 证据 |
|---|---|---|
| 帧动画素材 | Gemini 同会话生成 2 张 6 帧绿幕雪碧图（快跑循环、打招呼+眨眼+小跳），抠图切帧重排为等格动画条内联：`--mascot-run`（143×126/格）、`--mascot-wave`（201×162/格）；眨眼用同画布 inpaint 覆盖层 `--mascot-hero-blink / --mascot-dami-blink` 保证像素对齐 | `rounds/round-32/impl-log.md` |
| 页头交互 | 44px 分层图：定时眨眼（3.6–6.4s）；点击触发 `is-wave` 6 帧挥手小跳（冻结 620ms 时动画条 `-216px` 第 5 格，`.hdr-wave` 可见 / `.hdr-idle` 隐藏，截图单帧无串格）；11–20s 主动挥手；指针倾斜/高光保留 | `rounds/round-32/test-report.md` |
| 刷新快跑 | 删除 `.mascot-aura` 旧光环（DOM 0）；`setSyncing(true)` → `is-run` 快跑 6 帧循环 + 速度线；真实点击 `#btn-refresh` 更新于 10:30→10:35 且完成后 `raf=0/tasks=0/aura=false`；`setSyncing(false)` 时序：80ms `is-land` → 410ms `is-land is-wave` → 1410ms 静止 0fps | `rounds/round-32/test-report.md` |
| 加载与降级 | 加载 3D 大米加眨眼层 + 加快滑行；`reduce` 下点击/同步保持普通态、`raf=0`、`.hdr-run/.hdr-wave` 计算样式 `display:none`；当前页 Console 0 error | `rounds/round-32/review.md` |
| 验证与发布 | 静态 `checked 77 bad 0`、`index include count: 42`；测试部署 @105→@106；截图 `v109-wave-zoom.png`、`v106-run-zoom.png`、`v106-blink-zoom.png` 与预览 `run-strip-prev.png`、`wave-strip-prev.png`、`_preview_blink.png`、`_preview_dami_blink.png` 已逐张查看；只读未写表格；正式未推，仍 v9 @9 | `rounds/round-32/test-report.md` |

## 43. Round 33 动画细腻化（测试 @110，正式未推）

| 项 | 结论 | 证据 |
|---|---|---|
| 更多动作与帧数 | Gemini 同会话生成 3 张 8 帧雪碧图：8 帧快跑、8 帧跳跃+空中转身一圈+落地挥手、8 帧大米推车小跑+眨眼；等格切分保留垂直偏移（起跳高度不丢），资源 `--mascot-run/jump/dami-run` 内联（CSS 200KB） | `rounds/round-33/impl-log.md` |
| 速度线后置 | `.hdr-speed` 移到 DOM 最前且 `z-index:0`，人物层 `z-index:1`；加脚下尘团；截图 `v108-run-zoom.png` 确认飞影/尘团在小米身后 | `rounds/round-33/test-report.md` |
| 点击跳跃转身 | 点击触发 `is-jump`，冻结 560ms 动画条 `-200px` 显示背侧转身帧；`v108/v109-jump-zoom.png` 可见腾空转身；v110 `figTop=+1、overflowX=0` 不切屏 | `rounds/round-33/test-report.md` |
| 加载大米与提示文字 | 加载卡改为 8 帧推车动画（冻结 320ms 显示第 4 格眨眼帧）+ 尘粒；`LOADING_STAGE_SWITCH_MS 1800→2800`；截图 `v108-loader-zoom.png` | `rounds/round-33/test-report.md` |
| 欢迎双段转身飞行 | 起点 `(1152,101)` → Logo 旁转身点 `(335,89)` → 页头 `(1220,26)`，两段长 818/889px；T=1160 `face=0.383`、光环 0.83；T=1900 `face=-1` 朝右飞行；截图 `v108-turn-zoom.png`、`v108-right-zoom.png`；落位触发 is-land，3.1s 后 DOM 清理、0fps | `rounds/round-33/test-report.md` |
| 验证与发布 | 静态 `checked 77 bad 0`、`index include count: 42`；测试部署 @108→@109→@110；截图 `v108-run-zoom.png`、`v108-jump-zoom.png`、`v109-jump-zoom.png`、`v108-loader-zoom.png`、`v108-turn-zoom.png`、`v108-right-zoom.png` 与 3 张素材预览已逐张查看；只读未写表格；正式未推，仍 v9 @9 | `rounds/round-33/review.md` |

## 44. Round 34 动画再细腻化（测试 @113，正式未推）

| 项 | 结论 | 证据 |
|---|---|---|
| 飞影在身后 | `.hdr-run` 及 jitter 整体 `scaleX(-1)` 朝右跑，速度线/尘团 `1180..1212` 位于人物 `1198..1242` 左后方，距「更新于」10px 不遮挡；`run8.png` 8 帧逐张确认 | `rounds/round-34/test-report.md` |
| 欢迎 3D 掉头 | Gemini 8 帧雪碧图 `--mascot-turn`（832×88），转身 560ms 帧号缓入缓出，8 个视角（含背面）逐帧抓图 `turn8_frames.png` 确认；右飞沿用末帧朝右，无 `scaleX` 镜像 | `rounds/round-34/impl-log.md` |
| 点击 12 帧跳跃转体 | `--mascot-jump` 换 12 帧（1332×126），`mascot-strip-12` 1.25s 逐帧变速 + 挤压拉伸 + `hdr-jump-shadow`；`jump12.png` 12 帧逐张确认，峰值 `figTop=+0.1`，复位 1290ms | `rounds/round-34/test-report.md` |
| 空闲 0 动画 | 速度线/尘团默认 `animation-play-state: paused`（`.hdr-mascot .hdr-speed i/b` 优先级修正），仅 `.is-run` 运行；自然播完 `animCount=0 / raf=0 / tasks=[]` | `rounds/round-34/test-report.md` |
| 走查办法 | 逐帧冻结（欢迎用 `mascotSleep_+mascotWelcomeFrame_(start+T)`、CSS 用 `getAnimations().pause()+currentTime`）+ 几何采集 + PIL 拼图逐张查看；回归含减弱动效、自然计时、Console 收集 | `rounds/round-34/review.md` |
| 验证与发布 | 静态 `checked 77 bad 0`；线上克隆对比仅本轮 4 个文件差异；测试部署 @111→@112→@113；正式未推，仍 v9 @9；只读未写表格 | `rounds/round-34/test-report.md` |

## 45. Round 35 点击随机多组动作 + 连点修复（测试 @116，正式未推）

| 项 | 结论 | 证据 |
|---|---|---|
| 连点停末帧根因 | 帧条 CSS 动画常驻，首播后 `mascot-strip-12:finished@1250` 停在末帧，二次点击仅 hop/shadow 在动 | `rounds/round-35/plan.md` |
| 修复重播 | 动画只挂状态类（`.is-wave .hdr-wave .strip-anim` / `.is-run .hdr-run .strip-anim`），类移除即销毁；挥手二次播放实测同帧位 | `rounds/round-35/test-report.md` |
| 随机 4 组 12 帧动作 | `js_mascot_act.html`：`spin`/`double-bounce`/`backflip`/`peekaboo`，Gemini 生成 B/C/D 三张 12 帧雪碧图内联为 `--mascot-act-b/c/d`；随机且不连续重复，连点打断重播；`acts4x5.png` 逐组查看 | `rounds/round-35/impl-log.md` |
| 不裁切 | `MASCOT_ACT_BASE_Y=1.2px` + 幅度收敛；4 组逐 20ms 采样 `minTop 0.4~1.6 / maxBottom ≤49.1` | `rounds/round-35/test-report.md` |
| 回归 | 8 连点 4 组全覆盖无连续重复、每次结束 `raf=0/tasks=[]/animCount=0`；快速连点打断；减弱动效点击无效；自然加载欢迎/空闲正常；静态 `checked 78 bad 0` | `rounds/round-35/test-report.md` |
| 发布 | 线上克隆对比仅 5 文件差异；测试部署 @114→@115→@116；正式未推仍 v9 @9；只读未写表格 | `rounds/round-35/review.md` |

## 46. Round 36 点击动作组按需加载（测试 @117，正式未推）

| 项 | 结论 | 证据 |
|---|---|---|
| 首屏减负 | 4 组动作条移出 `css_mascots.html`（364KB → 187KB，−177KB），冷启动就绪时 `loaded=false`、`--mascot-act-b` 为空、无 `style#mascot-act-style` | `rounds/round-36/test-report.md` |
| 服务端接口 | 新增 `MascotActAssets.js`（177KB 常量）与 `apiGetMascotActs()`（`runApi_` + `requireViewer_` + `resolveSnapshotVisitor_`，只读不打开表格） | `rounds/round-36/impl-log.md` |
| 空闲预取 + 缓存 | 就绪后 1.2s + `requestIdleCallback` 预取，4065ms 完成并写 `sessionStorage`（181039B）；再次刷新 1513ms 已由缓存同步注入；失败最多重试 2 次 | `rounds/round-36/test-report.md` |
| 点击兜底 | 素材未到达时点击：先 `is-wave` 挥手并加载，到达（3.4s）后 `pending` 自动补播 `is-act` 随机动作，播完干净 | `rounds/round-36/test-report.md` |
| 回归 | 减弱动效下不注入缓存/不请求/点击无动作；恢复后 `raf=0/tasks=[]/animCount=0`、时间轴 34 项、`updated` 正常、Console 0 error；静态 `checked 79 bad 0` | `rounds/round-36/test-report.md` |
| 发布 | 线上克隆对比仅 4 文件差异；测试部署 @117；正式未推仍 v9 @9；只读未写表格 | `rounds/round-36/review.md` |

## 47. Round 37 页面滚动条悬浮化（测试 @118，正式未推）

| 项 | 结论 | 证据 |
|---|---|---|
| 根因 | 页面滚动在 window；四个 Tab 高度不同，长 Tab 原生纵向滚动条占约 15px、短 Tab 无滚动条，切换时 `clientWidth` 与 `main/topbar` 宽度跳变 | `rounds/round-37/plan.md` |
| 方案 | 隐藏原生 `html` 纵向滚动条（`::-webkit-scrollbar width:0`；Firefox `scrollbar-width:none` 回退，`body, body *` 保护内部容器）+ `js_scroll_overlay.html` 悬浮滑块（fixed 不占位、滚动/靠近右边缘显示、1.1s 自动隐藏、可拖拽、隐藏时不拦截点击、减弱动效去过渡） | `rounds/round-37/impl-log.md` |
| 宽度恒定 | 1536×825 与 1280×1100 下 `innerWidth == clientWidth`；四个 Tab（含可滚↔不可滚）`main/body/topbar` 宽度恒为 1536 / 1280 | `rounds/round-37/test-report.md` |
| 滑块行为 | 滚动 420px → `is-on`、拇指 451px/translate232；1.4s 后隐藏；右边缘悬停显示；拖拽 46px → scrollY 84 且 `is-drag` 仅拖拽中；隐藏时右边缘命中页面元素（MAIN/tabs） | `rounds/round-37/test-report.md` |
| 回归 | 减弱动效下显示/隐藏正常且 `transition-duration:0s`；`.meeting-grid .card` 保持 `overflow-y:auto` + `scrollbar-width:thin`；Console 0 error；静态 `checked 80 bad 0`；截图 `overlay-visible/hidden.png` 已逐张查看 | `rounds/round-37/test-report.md` |
| 发布 | 线上克隆对比仅 3 文件差异；测试部署 @118；正式未推仍 v9 @9；只读未写表格 | `rounds/round-37/review.md` |

## 48. Round 38 归档到 Closed OP 保留源行格式（测试 @119，正式未推）

| 项 | 结论 | 证据 |
|---|---|---|
| 根因 | 旧 `Archive.js` `writeClosedRow_` 只 `setValues` 写值 + 日期列 `M/d/yyyy` + F 列富文本；OP List 源行的背景、边框、对齐、换行、文字样式/颜色、数字格式与其他列富文本全部丢失（旧归档行 Closed OP 490 仅 4 个日期格式） | `rounds/round-38/plan.md` |
| 方案 | 按表头映射读源行 7 组格式（背景/文字样式/数字格式/水平+垂直对齐/换行/富文本），随值写入 Closed OP 并补整行黑色实线边框；富文本含链接/多段时逐格还原；完成日期取上一条数据行同列模板；对齐归一化；常量 `ARCHIVE_STYLE_DEFAULTS` | `rounds/round-38/impl-log.md` |
| 用例 | 备份后插入 `[TEST] 99001`（OP List 行 112，自定义 C/E/K/L/Q 格式），经 v119 页面 `apiUpdateField` 改 6.已完成 → `archived:true`，追加 Closed OP 行 491 | `rounds/round-38/test-report.md` |
| 格式核对 | 行 491：C 加粗红字 `#C00000`+绿底 `#D9EAD3`+LEFT+WRAP；E 橙底 `#FFE599`+CENTER；F 蓝字下划线；J 加粗蓝字 `#1155CC`；K 黄底+RIGHT+数字 `0.0`；L 黄底日期右对齐；M WRAP；A–R 全行黑色实线边框；N 完成日期继承上一行模板 + `M/d/yyyy` | `rounds/round-38/test-report.md` |
| 清理核对 | 删除 Closed OP 行 491、变更日志行 443–445；OP List 111 / Closed OP 490 / 日志 442 行、透视表 T1:X5、配置人员表 A1:I15、计数器 6652 与基线/备份一致；静态 `checked 80 bad 0`；线上回读 `Archive.js` 哈希一致 | `rounds/round-38/test-report.md` |
| 发布 | 克隆对比仅 `Archive.js` 1 文件差异；测试部署 @119；正式未推仍 v9 @9；只操作测试副本且已还原 | `rounds/round-38/review.md` |

## 49. Round 39 欢迎问候光云（测试 @121，正式未推）

| 项 | 结论 | 证据 |
|---|---|---|
| 问题 | 旧问候气泡带向下三角尖角、固定一处弹出 + 线性淡出，与右飞轨迹无呼应；若直接锚定 0.46 轨迹点还会压住筛选控件（控件右缘 ≈841） | `rounds/round-39/plan.md` |
| 方案 | 去尖角改柔光光晕光云；锚定右飞曲线 `trailAt=0.62` 下方 8px，并用 `mascotWelcomeSafeRight_` 避开标签/筛选器；`inStart=1460/inDur=520` 模糊+缩放回弹凝成，漂浮 16px/上浮 7px，`outStart=2400/outDur=540` 放大变模糊淡出 + 3 个光点下沉散去 | `rounds/round-39/impl-log.md` |
| 逐帧核对 | 1536：1600 blur 4.93/scale .959 → 1980 峰值清晰（944–1069 × 79–134）→ 2450 起模糊上浮成光点 → 2990 完全消失；全程与 `.tab`/筛选控件零重叠；光点透明度 0→0.27→0.87→0.85→0.22→0；拼图与截图已逐张查看 | `rounds/round-39/test-report.md` |
| 窄屏 | 1100 峰值 857–991 × 93–148；1038 峰值 866–990 × 91–146，均在控件右侧留白区、轨迹下方 | `rounds/round-39/test-report.md` |
| 回归 | 自然播放 `active=false/landed=true/无 .top-welcome/raf=0/tasks=[]`；减弱动效 `played=true/active=false`；Console 0 error；静态 `checked 80 bad 0`；未写表格 | `rounds/round-39/test-report.md` |
| 发布 | 克隆对比仅 2 文件差异；v120 初版→v121 调整后测试部署 @121；正式未推仍 v9 @9 | `rounds/round-39/review.md` |

## 50. Round 40 问候光云贴合主飞行轨迹并与落位同步（测试 @122，正式未推）

| 项 | 结论 | 证据 |
|---|---|---|
| 诉求 | 「出现在小米飞行轨迹的主要路径区域，小米最终停留在右上角时文字再消失；自然、不突兀、有高级感和亲切感」 | `rounds/round-40/plan.md` |
| 方案 | 问候光云时间改由 `WELCOME_TIME` 推导：`inStart=rightStart+120`（1780）、`inDur=460`（右飞时凝成）；`outStart=rightStart+rightDur-160`（2680）、`outDur=400` 至 `endAt=3080`（落位瞬间仍可见并随回弹散去）；`trailAt=0.56`、轨迹下方 10px；主副句错峰 130ms 凝出；光点改为向上轻扬；气泡暖白渐变 + 暖光阴影 | `rounds/round-40/impl-log.md` |
| 逐帧核对 | 1536：T1850 op .20/blur 5.63 → T2050 凝成中（hi .96 / sub .22）→ T2200–2650 清晰（rect 884–1011 × 80–137，位于主轨迹 335→1331 中段下方，轨迹从气泡上方滑过）→ T2800 op .78 → T2880 已落位 op .5 → T3040 .028 → T3070 消失；全程 `hit` 为空；拼图与截图已逐张查看 | `rounds/round-40/test-report.md` |
| 窄屏 | 1100/1038：峰值 864–991 × 100–157，命中控件右侧留白（控件右缘 841），不遮标签/筛选器 | `rounds/round-40/test-report.md` |
| 回归 | 自然播放按 100ms 采样：1805 起显 → 2020–2700 满透明 → 落位后 2869 op .56 → 3070 消失；结束 `active=false/landed=true/无 .top-welcome/tasks=0/raf=0`；减弱动效 `played=true/active=false/无 .top-welcome`；Console 0 error；静态 `checked 80 bad 0`；未写表格 | `rounds/round-40/test-report.md` |
| 发布 | 克隆对比仅 `css_mascot_3d.html`、`js_mascot_welcome.html` 2 文件差异；测试部署 @122；正式未推仍 v9 @9 | `rounds/round-40/review.md` |

## 51. Round 41 页头小米各状态统一视觉身高与脚底基线（测试 @123，正式未推）

| 项 | 结论 | 证据 |
|---|---|---|
| 问题 | 默认 idle 身高 41.62px/脚底 42.81，点击动作 38.4–40.5px/脚底 44.85，挥手 40.18/42.37，快跑平均 38.66/≈40.1；素材透明边距不一致导致点击后回 idle「闪一下变大」 | `rounds/round-41/plan.md` |
| 方案（主人确认推荐） | 统一视觉身高 40px、脚底 y=43.4px：idle 三层 `translateY(1.4px) scale(.961)`；挥手盒 -52%→-50%；快跑 50.7×44.49、translate -48%（jitter -51%）；4 组点击动作各自校准 w/h/baseY（spin 39.6×44.99/-0.74、double-bounce 43.0×45.95/-1.16、backflip 41.6×44.35/-0.37、peekaboo 43.6×44.44/-0.42），去掉全局 `MASCOT_ACT_BASE_Y` | `rounds/round-41/impl-log.md` |
| 尺寸核对 | 校准后 idle 40.00/43.40、挥手 40.18/43.26、快跑平均 40.00/43.40、点击 f0≈39.2/f11≈40.8/43.40；截图差分 idle h 44→43，act/run 41，`r41-compare.png` 逐行确认改前差 2–4px、改后一致 | `rounds/round-41/test-report.md` |
| 不裁切 | 逐 10ms 扫 4 组动作 box，最顶时刻截图可见像素 top：spin 1、double-bounce 4、backflip 1、peekaboo 2（均 ≥0）；maxBottom ≤49.18 < 52 页头 | `rounds/round-41/test-report.md` |
| 切换回归 | 真实点击：is-act 期间 w=43/h=45.95/baseY 生效；结束后 60ms 内 class/inline 样式清空、idle opacity 1、tasks 0；同步 run→is-land→is-wave→2.6s 后 tasks=[]、raf=0；减弱动效 skip；Console 0 error；静态 `checked 80 bad 0` | `rounds/round-41/test-report.md` |
| 发布 | 克隆对比仅 `css_mascot_3d.html`、`js_mascot_act.html` 2 文件差异；测试部署 @123；经主人确认后 2026-12-22 push origin/main（ec7a2d2）并发布正式：创建 version 11、正式部署 @11，复克隆正式项目 90 文件与本地 0 差异，「PD 看板 应用」@1 未动 | `rounds/round-41/review.md` |

## 52. Round 42：未填状态可编辑、风险清单统计状态不准确、时间轴按需求标签可点击

| 项 | 结论 | 证据 |
|---|---|---|
| 问题 1 | 状态看板「未填状态」列 `col.kind=''` 未创建 Sortable，卡片无法拖出改状态；详情抽屉对有编号条目本可编辑 | `rounds/round-42/plan.md` |
| 方案 1 | `enableDrag(zone, canDrop)` 用 `group: { name: 'kanban', put: !!canDrop }`；所有状态列建 Sortable，「未填状态」列只出不进；仅可接收列绑定 dragover 高亮 | `rounds/round-42/impl-log.md` |
| 验证 1 | 实测拖出：`saveField` 收到 `oldV:''`、`newV:'1.需求中'`，卡片落目标列；Hold 拖入未填状态列被拒（`saved=[]`、仍在 HOLD）；详情状态下拉可用；截图 `r42-kanban.png` 已查看 | `rounds/round-42/test-report.md` |
| 问题 2 / 方案 2 | `buildRisks_` 跳过非 1–5 状态；新增 `RISK_KEYS.STATUS_INVALID`「状态未填或不准确」，统计全部 OP List 状态为空（NONE）或无法识别（UNKNOWN）需求，隐藏条目的风险项带 `risk.item` 精简快照，该组不受筛选影响并计入总数/角标；`Mail.js`/`Maintenance.js` 同步 | `rounds/round-42/impl-log.md` |
| 验证 2 | 浏览器注入显示「状态未填或不准确 2」、明细「状态为空」「无法识别：进行中」、角标 19→21（截图 `r42-risk.png` 已查看）；Node VM 自检 `count=3`、隐藏条目有快照、正常状态不入组 | `rounds/round-42/test-report.md` |
| 问题 3 / 方案 3 | 时间轴按需求左侧标签无点击事件；新增 `bindGroupLabelClick_`，需求父行/人员子行标签单击弹小卡片、双击开详情，OP 链接不拦截，`.grp.is-clickable` 手型与悬停高亮；覆盖归档行与未填状态空行 | `rounds/round-42/impl-log.md` |
| 验证 3 | 「按需求」27/27 标签 `is-clickable`；已归档 OP-41460 标签单击出现 `.item-card`、双击打开只读抽屉（截图 `r42-timeline-card.png` 已查看）；Console 0 error；静态 `checked 80 bad 0`、`include_` 44 | `rounds/round-42/test-report.md` |
| 部署与提交 | 测试项目创建 v124/v125（同代码，v124 中间版本），测试部署 @125；正式未推仍 @11；commit 后按规则先问主人是否 push | `rounds/round-42/review.md` |

## 53. Round 43：表格新增需求自动补编号与看板兜底

| 项 | 结论 | 证据 |
|---|---|---|
| 问题 | 表格新增只编辑名称/状态列才调用补号，填其他列/插行不补；`assignMissingNumbers_` 只补 A 列为空的行，人工误填不覆盖；无编号时看板不能拖/编辑 | `rounds/round-43/plan.md` |
| 方案 | `handleOpListEdit_` 任意编辑后补号并触发 Adhoc 扫描；`onSourceChange` 对插入/删除行、排序补号；`snapshotTick` 重建前补号；`buildBoardData_` 对管理员/技术 fresh 刷新补号，业务只读不写；沿用统一计数器与 `AUTO_NUMBER` 日志 | `rounds/round-43/impl-log.md` |
| 真实测试环境 | 备份测试两表；测试 OP List 第 112 行 `[TEST] R43 自动编号测试`（A 列留空）由定时快照重建自动补为 6653，计数器 6652→6653，变更日志记「定时任务 / 自动编号（D21）」；随后清空测试行/日志、计数器恢复 6652，与备份一致 | `rounds/round-43/test-report.md` |
| 单测与静态检查 | Node VM 5/5 通过（任意列编辑补号、补号触发 Adhoc、Status 仍归档、结构变更条件、按角色刷新兜底）；静态 `checked 80 bad 0`、`include_` 44 | `rounds/round-43/test-report.md` |
| 部署与提交 | 测试项目 v126，测试部署 @126；正式未推仍 @11；正式表 A 列提示/保护未动，待主人确认；commit 后按规则先问主人是否 push | `rounds/round-43/review.md` |

## 54. Round 44：看板开机欢迎动画管理员全局开关（D31）

| 项 | 结论 | 证据 |
|---|---|---|
| 需求与方案 | 主人要求「看板开启时的动画可以有开关 开启 或者 关闭」，确认采用管理员全局开关：设置新增「界面」页签，参数存配置页参数块「开机欢迎动画」，默认开启、全员共用，快照下发 `uiDefaults.welcomeAnimation`，欢迎动画播放前做前置判断，旧快照缺省开启 | `rounds/round-44/plan.md` |
| 实现 | 新增 `UiSettings.js`（读取/校验/保存、首次追加参数行、变更日志、`apiSaveUiSettings` 需 `EDIT_CONFIG`）；`ConstantsUx3.js` / `ConstantsUiUx3.js` 加参数/默认值/取值/文案与 `TAB_KEYS.UI`；`SettingsPanel.js` 返回 `ui` / `uiDefaults`；`BoardData.js` 下发 `uiDefaults`；`js_settings.html` 新增「界面」页签与 `renderUiTab`；`js_mascot_welcome.html` 增加 `mascotWelcomeEnabled_()` gate | `rounds/round-44/impl-log.md` |
| 真实测试环境 | 备份测试两表（`1OZN...`、`1ucU...`）；测试项目 v127 部署 @127；设置 → 界面可切换保存，配置页追加参数行 `开机欢迎动画 = 关闭` 并记日志；新打开看板 `uiDefaults.welcomeAnimation=false`、轮询 7.9 秒无 `.top-welcome` / `is-welcome`；切回开启后新打开看板 `welcomeAnimation=true`，欢迎动画正常播放并截图；清理参数行与 2 条日志，OP List 111 行 / Closed OP 490 行与备份一致 | `rounds/round-44/test-report.md` |
| 单测与静态检查 | Node VM 6 项通过（参数缺失/非法默认开启、关闭/开启识别、保存需管理员权限、首次写参数行与日志、值未变不写、非法输入拒绝、欢迎动画 gate 与旧快照/减弱动效回归、改动脚本语法解析） | `rounds/round-44/test-report.md` |
| 部署与提交 | 测试项目 v127，测试部署 @127；正式项目 v12，正式部署 @12；正式表未改动；commit `5e25a09` 已 push 到 origin/main；正式页面只读冒烟通过（标题正常、欢迎动画默认播放，设置「界面」显示默认开启，未保存） | `rounds/round-44/review.md` |

## 55. Round 45：需求详情支持修改 Priority（D32）

| 项 | 结论 | 证据 |
|---|---|---|
| 需求与边界 | 详情抽屉「修改」区缺 Priority 输入框，无法改优先级。主人确认：管理员 / 技术组可改任意未归档需求，业务仅自己的需求（Project Owner 匹配），已归档不可改；Priority 允许留空，有值时 1–100 数字（允许小数） | `rounds/round-45/plan.md` |
| 实现 | `ConstantsWrite.js` 新增 `EDIT_PRIORITY`、`WRITE_KIND.PRIORITY`、`WRITABLE_FIELDS.PRIORITY`、`WRITE_LIMITS.MIN_PRIORITY`，技术/业务动作与业务仅本人动作加入优先级；`WriteSupport.js` 新增 `normalizePriorityText_`，支持数值归一化、1–100 校验、留空清空、数字写单元格与 `latestItemFields_` 返回优先级；`BoardData.js` 计算每条 `canEditPriority`；`js_dialogs.html` 增加 Priority 字段与输入控件；`js_drawer_save.html` 保存后刷新只读信息栏与本地条目；`ConstantsUiWrite.js` 更新提示文案 | `rounds/round-45/impl-log.md` |
| 单测与静态检查 | Node VM 6 组测试全部通过（权限矩阵、归一化与校验、写表按表头定位/留空、`checkFieldChanges_` 冲突与越权、前端表单与字段映射、改动文件语法解析）；源码全量语法解析通过，唯一超 800 行的既有 `js_timeline.html` 本轮未动；本轮修改文件与函数均符合约束 | `rounds/round-45/test-report.md` |
| 真实测试环境 | 备份测试两表（测试副本 `1qVNV5njfZeML_x99nFpEa4DnPiFCv5bosSDs49e-OSk`、测试辅助表格 `1sFhkyZOC1ANOEoXWchysbIXicaVYtfofCy-06oUZOOY`）；测试项目 v128 部署 @128；`[TEST]` 行 6653/6654 验证管理员 40→85、非法 120 被拒并回退、留空保存为 `—`、业务本人 66 可保存而他人 Priority 禁用、技术组 6654 40→55 可保存；写表/变更日志/自动排序一致；截图已逐张查看 | `rounds/round-45/test-report.md` |
| 清理核对 | 删除 OP List 测试行 6653/6654（原排序后行 36/42），计数器 `配置!J8` 还原 6652，角色 `配置!D2` 还原管理员，参数「开机欢迎动画=开启」不变；清空本轮变更日志行 449–462，保留基线 447–448；OP List 111 行/6652、Closed OP 490 行、配置页与备份一致，测试两表检索无 `[TEST]`/6653/6654 残留 | `rounds/round-45/test-report.md` |
| 部署与提交 | 测试项目 v128，测试部署 @128；正式未推仍 v12 @12，正式表未读写；commit `[OP-41550]feat: 需求详情支持修改优先级（测试 v128）`（先问主人是否 push） | `rounds/round-45/review.md` |

## 56. Round 46：全站日期输入框整区域点击展开（D33）

| 项 | 结论 | 证据 |
|---|---|---|
| 需求与边界 | 全站所有日期输入框应点击组件任意区域即可展开选择器，不再必须点右侧小图标；覆盖需求详情 / 归档、新增需求表单、排期明细、工作日历弹窗、时间轴跳转日期及动态新增的日期框；禁用态保持不可点击 | `rounds/round-46/plan.md` |
| 实现 | 初版 `showPicker()` 在 GAS 跨域 iframe 抛 `SecurityError` 已废弃并回退；最终只改 `src/css_main.html`：`input[type="date"]` 相对定位 + `cursor:pointer`，`::-webkit-calendar-picker-indicator` 绝对定位铺满输入框并 `background-position: right center` 保持图标在右侧；无 JS、无外链、不改后端与写表 | `rounds/round-46/impl-log.md` |
| 单测与静态检查 | `test_date_click_css.js` 5 项全部 PASS（相对定位、热区铺满与图标显示、无 showPicker 残留、禁用态规则、文件行数）；`css_main.html` 在 800 行限制内 | `rounds/round-46/test-report.md` |
| 真实测试环境 | 备份测试两表（测试副本 `10x53N7ko_RyUbwE7q2iw-josv_3I2oOH6njk92qN4rA`、测试辅助表格 `1F08RfkuK-0fW0sq2dEU5ZZebg4-qmzuJ-JgvNRTfGXo`）；测试项目 v131 部署 @131，clone 线上与本地一致；跨域 iframe 内点临时日期框中心 + ArrowRight + Enter 改值验证原生选择器展开（对照禁用热区值不变）；6 类日期控件逐一验证图标右侧不遮挡，表单均取消未保存；Console 0 error；截图逐张查看 | `rounds/round-46/test-report.md` |
| 清理核对 | 全程只读未写测试行，无需要清理的测试数据；OP List 111 行（6652）、Closed OP 490 行（849）、配置页与变更日志 448 行均与备份一致 | `rounds/round-46/test-report.md` |
| 部署与提交 | 测试项目 v131，测试部署 @131；正式未推仍 v12 @12，正式表未读写；commit `[OP-41550]style: 日期输入框点击任意位置展开选择器（测试 v131）`（先问主人是否 push） | `rounds/round-46/review.md` |

## 57. Round 47：时间轴「+缓冲」手柄（D34）

| 项 | 结论 | 证据 |
|---|---|---|
| 需求与边界 | OP-39244 这类只有预计发布 + 人天、无排期明细的默认条不显示缓冲期；原操作要先把条右端拖到发布日、再把工作条拖回原结束日（两次），在详情改预计发布又会拉长整条。主人选择「时间轴增加加缓冲入口」，详情字段保持现状 | `rounds/round-47/plan.md` |
| 实现 | `ConstantsUiWrite.js` 新增手柄文案；`js_timeline_items.html` 新增 `BUFFER_ADD` 角色/id、`workEndSegment`、`canAddBufferFor`、`bufferAddVisItem`，按人和按需求两种视图生成，缓冲刷新同步显隐；`js_timeline.html` 悬停选中按 `EDIT_ETA` 放行、只允许横拖、点击提示；`js_schedule_edit.html` 新增 `onAddBufferMove` / `saveAddBufferQuiet` / 失败快照恢复，无明细时默认条自动固化并和 ETA 一次保存；`css_main.html` 虚线小框样式 | `rounds/round-47/impl-log.md` |
| 单测与静态检查 | `test_add_buffer.js` 10 项全部 PASS；脚本语法检查通过；4 个修改文件 ≤800 行，`js_timeline.html` 863 行（修改前 852，历史遗留） | `rounds/round-47/test-report.md` |
| 真实测试环境 | 备份测试两表（测试副本 `1MWxi4xFarMpjaYHl0xqyt-RifLs2BLiDssYCrfgwOZg`、测试辅助表格 `1OlWMxQwED_UuOLESjl2RxX-kYNVjvrXk9SpNuEvZRVM`）；测试项目 v132 部署 @132；新建 `[TEST] R47缓冲手柄`（0.5 人天、ETA 12/30、无明细），拖「+缓冲」到 1/5：本地即时出现明细与缓冲，最终态 `etaUpdated=2027-01-05`、`buffer=12/31–1/5 4 工作日`，工作段仍 12/30–12/30，toast 正常，0 error；截图逐张查看 | `rounds/round-47/test-report.md` |
| 清理核对 | 删除 OP List 第 112 行（6653）、排期明细第 7 行；清空变更日志 A449:H453（5 行）；还原 `配置!J8=6652`；OP List 111 行、配置页 20 行、排期明细 6 行与备份逐行 0 差异，Closed OP 第 490 行未变，刷新后测试条目消失 | `rounds/round-47/test-report.md` |
| 部署与提交 | 测试项目 v132，测试部署 @132；正式未推仍 v12 @12，正式表未读写；commit `[OP-41550]feat: 时间轴增加发布缓冲手柄（测试 v132）`（先问主人是否 push） | `rounds/round-47/review.md` |

## 58. Round 48：日期框日历图标尺寸修正（D33 补充）

| 项 | 结论 | 证据 |
|---|---|---|
| 需求 | Round 46 将日期指示器铺满输入框后，原生日历图标随伪元素盒子放大（主人截图「结束日期」图标过大）；需保留整块可点热区并把图标恢复到正常尺寸 | `rounds/round-48/plan.md` |
| 实现 | `src/css_main.html` 的 `::-webkit-calendar-picker-indicator` 增加 `background-size: 16px 16px; background-position: right 8px center;`，其余铺满热区规则不变；无 JS/后端改动 | `rounds/round-48/impl-log.md` |
| 验证 | 推送前克隆对比仅 `css_main.html` 差异；测试项目 v133 部署 @133；测试页页头日期框与新增需求弹层日期框图标均为 16px（截图逐张查看），左右两端 `elementFromPoint` 均命中输入框，控制台 0 error；只读无写入 | `rounds/round-48/test-report.md` |
| 部署与提交 | 测试项目 v133，测试部署 @133；正式未推仍 v12 @12，正式表未读写；commit `[OP-41550]fix: 修正日期框日历图标过大（测试 v133）`（先问主人是否 push） | `rounds/round-48/review.md` |

## 59. Round 49：统一弹窗蒙版点击与 Esc 关闭（D35，测试 @134）

| 项 | 结论 | 证据 |
|---|---|---|
| 需求 | 所有弹窗交互更友好灵活：点周围灰色蒙版可关闭，类似常见轻量弹窗交互；补充 Esc、防误关、焦点与动效 | `rounds/round-49/plan.md` |
| 实现 | `js_api.html` 统一蒙版轻量关闭（按下/松开都在蒙版 + `elementFromPoint` 校验）、`dismissDialog()` Esc 栈、确认框取消与焦点归还、表单容器聚焦；`js_card.html` Esc 接入；`js_header_mark.html` 铃铛支持 Esc；`css_main.html` 蒙版轻模糊/淡入 + 卡片进场 + 减弱动效关闭 | `rounds/round-49/impl-log.md` |
| 验证 | v134 浏览器 20 项全 PASS：设置蒙版关闭/内部点击/双向拖选不误关、确认框 Esc 与蒙版取消+确定仍 true、三层叠加 Esc 只关最上层、新增需求蒙版/Esc 关闭并归还焦点、日历/延期蒙版关闭、铃铛 Esc、减弱动效、Console 0 error；2 张截图逐张查看；只读打开/取消未写表 | `rounds/round-49/test-report.md` |
| 部署与提交 | 测试项目 v134，测试部署 @134；正式未推仍 v12 @12，正式表未读写；commit `[OP-41550]feat: 统一弹窗蒙版点击与 Esc 友好交互（测试 v134）`（先问主人是否 push） | `rounds/round-49/review.md` |
