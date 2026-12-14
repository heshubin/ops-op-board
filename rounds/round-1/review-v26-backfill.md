# v26 第 2 轮审查补做（用户体验 + 功能回归与数据安全）

- 审查时间：2026-12-15
- 审查对象：`src-v18-backup/`（v18）→ `src/`（v26）的全部改动，代码基准是提交 `5097383`「[OP-41550]chore: 初始化项目看板仓库（Apps Script v26 源码、设计文档、交接资料、Trae 项目规则）」（当前 HEAD `352d5ad` 只改文档，`src/` 未变）；被审代码 = 线上「Ops Board 测试」部署版本 **v26**（2026-12-09 17:11 建）
- 审查范围：D24–D28、U8–U11、R27–R32、第 1 轮审查修正项（UX4-1~8、N2、S3）
- 方式：**只读**。没有改任何代码、没有读写任何表格、没有打开 /exec 或任何浏览器、没有跑测试；本文件是本次唯一的写操作。
- 说明：工作区里有未提交改动（`js_header_mark.html`、`js_week_grid.html` 的 K1 修复；`Load.js`、`WorkCalendar.js` 两句注释对齐；删除 `MailAuthTest.js`），属于本轮第 2、3、5 项的在做工作，**不作为 v26 的结论依据**；本报告一律以 git HEAD（v26）的代码为准，行号也按 HEAD 计。
- 线上与本地一致性：`rounds/round-1/plan.md` 附录 A 记录，2026-12-15 已用 `clasp clone` 与本地 `src/` 逐文件比对：77 个文件一一对应、75 个逐字节相同、2 个（`Load.js:190`、`WorkCalendar.js:116`）只差注释措辞。所以「`src/` 的逻辑 = 线上 v26 的逻辑」成立，本报告不再重复验证。

## 材料清单

| 材料 | 路径 / 数量 | 用途 |
|---|---|---|
| 第 2 轮需求与细则 | `workflow-ux3/plan.md`（U8–U11、R27–R32、第 6 项）、`2026-11-30-ops-op-board-design.md`（D24–D28） | 判定「实现是否符合设计」 |
| 实现记录 | `workflow-ux3/impl-log.md`（第 2 轮 + 「交接状态」） | 核对改动文件清单与自称结论 |
| 走查结果 | `workflow-ux3/test-report.md`（第 2 轮 R2-1 的 1–24 项、R2-D28 的 D28-1~10、R2-清理与核对、交接状态） | 交叉核对截图与结论 |
| 第 1 轮审查基线 | `workflow-ux3/review-ux.md`、`review-regression.md`、`review.md`；`verification/decision-traceability.md`；`handover/01`、`handover/02` | 格式与检查项复用、修正项回收 |
| 代码 diff | `d:\code\kiroWP\docs\active\ops-op-board\src-v18-backup\`（62 个文件）→ `d:\code\ops-op-board\src\`（77 个文件，HEAD）；v26 推送的 7 个文件逐行读完 | 功能回归与数据安全 |
| 截图 | `d:\code\kiroWP\docs\active\ops-op-board\workflow-ux3\screens\r2\`，**66 张 PNG**，全部用文件读取逐张打开看过 | 用户体验与「截图能否佐证结论」 |

## 结论

**v26 的 D28 发布日期同步、U8–U11、D24–D27 都实现正确、走查证据基本齐全，没有数据安全或权限绕过的漏洞；第 1 轮审查的 UX4-1~8、N2、S3 全部确认已修。唯一阻塞项是 v26 里仍然存在的 K1（勾「显示全部日期」时点周日表头「日 13→」会落到周一），本轮已按方案 A 在改、随 v27 发布即可。**

**Verdict：需修改**（阻塞项只有 K1 一条，且修复已在本地进行中）

## 已核对、没有问题的部分

| 项 | 依据 |
|---|---|
| D28 冲突检查在拖动保存时生效：前端带上「打开/拖动前的有效发布日期」，与表格当前值不同就整单拒绝 | `ScheduleWrite.js:59-67`（`apiSaveSchedule` 先 `requireAction_(EDIT_SCHEDULE)`，再 `normalizeReleaseRequest_`）、`ScheduleWrite.js:84`（写之前 `checkReleaseLocked_`）、`ScheduleEtaSync.js:55-59`；截图 `r2-45-release-conflict.png`、test-report D28-8 |
| D28 「N 空写 N，N 有值写 O 且 N 保留」 | `WriteSupport.js:180-187`（`releaseColumnKey_`，Q2 原有规则）、`ScheduleEtaSync.js:85-90`；截图 `r2-40b-release-drag-later-saved.png`（toast 同步为 12/13）、`r2-44-release-drawer-eta-empty.png`（N 空 → 写 N=12/15）、test-report D28-1/2/6/7 |
| D28 多人取最晚结束日 | `ScheduleEtaSync.js:65-67`（`scheduleLastEnd_` 取 max）、`:86-88`；截图 `r2-43-release-multi-max.png`、test-report D28-5 |
| D28 撤销把 N、O 按拖动前原值写回，值没变的列不写 | `ScheduleEtaSync.js:28-30`（只回写 N、O 两列）、`:112-125`（`restoreReleaseCells_`）；前端 `js_schedule_edit.html:446`（`restore: ctx.restore`）、`:510-520`（`undoMove`）；截图 `r2-41b-release-drag-earlier-undo.png`（恢复为 12/13）、`r2-42b-release-undo-empty-undo.png`（O 清空、回到 N 12/11）、test-report D28-3/4 |
| D28 日志原因齐全、且区分三种来源 | `ScheduleEtaSync.js:15`（排期变化同步）、`:18`（撤销还原）、`:21`（上线一次性同步）、`:135-143`（`writeReleaseCell_` 写「更新发布时间 旧 → 新 + 原因」）；test-report D28-1/3 |
| 「排期明细超出发布日期」不会因同步而误报：同步后提示自然为空 | `ScheduleWrite.js:125-131`（先写明细、再同步发布日期）、`:142` 与 `:212-227`；截图 `r2-46-release-risk.png`（该组 0） |
| 交互「先本地更新界面、再后台保存」在两条 D28 路径上都成立 | 拖动：`js_schedule_edit.html:369-370`（先 `applyReleaseLocally(localReleaseSync(...))` 再存）；信息栏：`js_drawer_save.html:46-52`（先 `previewItemLocally` 再 `callServer`）、`js_local_item.html:30-45`；截图 `r2-40a-release-drag-later-local.png`（条块已到 12/13、提示未出） |
| 提示文字与实际行为一致（同步 / 撤销两种文案） | `ConstantsUiUx3.js:116`（`已保存，发布日期同步为 ` / `已撤销，发布日期恢复为 `）、`js_schedule_edit.html:471-490`；截图 `r2-40b`、`r2-41b`、`r2-42b`、`r2-44` |
| 信息栏同时手改「预计发布」时跳过自动同步（D28 特例） | `DrawerWrite.js:59-65`（`manualRelease` → `{skip: true}` 且不做发布日期冲突检查，字段写入在 `:77-81` 之后）；**代码符合设计，但没有实测**（见「未覆盖项」） |
| U8 弹窗即开、不重复打开 | `js_api.html:61-89`（`FORM_MODAL.token` + `isFormModalOpen(token)`）；截图 `r2-01`、`r2-02`、`r2-03-add`、`r2-03-calendar`、`r2-03-delay`、`r2-03-loaddetail`（每个都只有 1 个弹窗） |
| U9 周分隔线、周卡片「（周二–周六）」、只在周日标「→」 | `js_week_grid.html:223-226`（只对 `WEEK_NEXT_WEEKDAY` 即周日加 `wk-next`）、`ConstantsUiUx3.js:92`（`（周二–周六）`、`→` 及悬停说明）；截图 `r2-09`、`r2-10`、`r2-11`、`r2-14e` |
| U10 表头标记（全员/个人、放假/调休/加班/待定、删除、备注） | `js_header_mark.html:96-129`（点表头 → 菜单 → 确认写日历）、`js_header_mark.html:231`（`quickMark`）；截图 `r2-12`、`r2-13`、`r2-14`、`r2-14f`、`r2-14g`、test-report R2-1 第 11 项 |
| U11 只提示、不拦截 | `js_add_form.html:159-161`（`addFormProblem` 只查名称）、`:169-175`（Function 提示独立于提交校验）；截图 `r2-31-add-no-function.png`（提示出现、「添加」可点） |
| D24 归档行可改 3 个字段、可重新打开，只有管理员能做 | `ArchivedWrite.js:19-21`（`apiSaveArchived` → `EDIT_ARCHIVED`）、`:169-171`（`apiReopenArchived` → `REOPEN_ARCHIVED`）、`ConstantsWrite.js:31-46`（技术/业务动作表里没有这两项）；截图 `r2-20a`、`r2-20`、`r2-21`、`r2-22`、`r2-23`、`r2-24`、`r2-37-role-tech.png` |
| D25 全组：Tech Owner 可写组名，排期按组展开到每个成员泳道 | `js_dialogs.html:310-323`（候选里追加「组名（N 人）」）、test-report 第 16 项；截图 `r2-27`、`r2-27b`（5 条泳道都有该卡片、各人负载上升）、`r2-28-group-691.png` |
| D26 人员与权限、数据源页：新增/修改/冲突/自锁保护，数据源只读可看 | `PeopleAdmin.js:18-20`（`apiSavePeople` → `EDIT_CONFIG`）、`SettingsPanel.js:37-39`（两张表名称与链接）；截图 `r2-04`、`r2-05a`、`r2-05`、`r2-06`、`r2-06b`、`r2-06c`、`r2-07`、`r2-08` |
| D27 默认显示范围：参数写入配置、本页「今天」立即生效、新页面按设置打开、本页手动范围不被覆盖 | `ViewSettings.js:71-73`（`apiSaveViewSettings` → `EDIT_CONFIG`）、`js_settings.html:218-229`（保存后 `refreshQuietly(true)`）、`ConstantsUiUx3.js:83`（生效时间文案）；截图 `r2-16`、`r2-16b`、`r2-17`、`r2-18`、`r2-18b` |
| 例会一键回顾（过去 2 周 + 未来 3 周，切时间轴并最大化） | 截图 `r2-29-meeting-button.png`、`r2-30-meeting-review.png`（范围 11/24–1/2，最大化） |
| 三种角色权限：技术不能改配置/归档/日历，业务只能改自己需求的确认截止；新接口全部走服务端校验 | `ConstantsWrite.js:31-46`、`ArchivedWrite.js:21/171`、`PeopleAdmin.js:20`、`ViewSettings.js:73`、`CalendarData.js:100`、`DrawerWrite.js:33`（逐字段 `requireAction_`）；截图 `r2-37-role-tech.png`、`r2-38-role-biz.png` |
| 正式表拦截仍生效：读源表、读辅助表前都先断言不是正式表 ID | `Guard.js:16-19`（`assertNotProduction_`）、`:27-31`（`openSource_`）、`:41-44`（`openAux_`）；`Constants.js:11-17`（源表=测试副本 `1Twq8bEj…`，辅助表=`1j2wSJ…`，正式表只出现在拦截常量里） |
| 冲突检测覆盖面没有退化（字段旧值、明细版本号、发布日期、人员表、归档行） | `DrawerWrite.js:56`（字段按打开时的旧值比对）、`ScheduleWrite.js:103-112`（明细版本号比对在 `:106`）、`ScheduleEtaSync.js:55`（发布日期）、`ScheduleWrite.js:84`；截图 `r2-06c`、`r2-22`、`r2-36c`、`r2-45` |
| 编码约束：无超过 800 行的文件、没有超过 120 行的函数、关键阈值都在常量里 | HEAD 77 个文件中最长是 `js_timeline.html`（本次按 HEAD 逐文件数得 703 行，impl-log 记 753 行，两种数法都远小于 800）；v26 新增/改动的函数逐个量过，最长 `replaceScheduleRows_`（`ScheduleWrite.js:229-281`）约 53 行；新增阈值集中在 `ConstantsUiUx3.js:39-46`、`js_week_grid.html:18-34` |
| 无密钥、凭证、token；无正式表 ID 被用于读写 | 全 `src` 扫描 `AKIA`、`BEGIN PRIVATE`、`client_secret`、`password=`、`api_key`、`token=`、正式表 ID：只命中 `Constants.js:17` 的拦截常量；`MailAuthTest.js`（HEAD 内仍在，本轮计划删除）也只有 `getActiveEmail_` 一类调用，无凭证 |
| 测试数据清理：按 test-report 的 R2 清理表逐项与基线一致 | `workflow-ux3/test-report.md` 第 2 轮「R2-清理与核对」：OP List 92 条、Closed OP 483 行、透视表 441/441、配置 25 人、排期明细 2 行、日历 1 行、延期/基线/提醒 0、快照条目 17 无 `[TEST]`。**本次未在线复核**（见「未覆盖项」） |

## 需要修改（阻塞）

| ID | 角度 | 严重度 | 问题 | 建议动作 |
|---|---|---|---|---|
| B-1 | 用户体验（K1，v26 现状） | 中 | 勾「显示全部日期」后，周日表头「日 13→」标签约 67 px 而每天只有约 41 px，标签向右溢出到周一格子上；`js_header_mark.html:106` 用 `openCalendarPop(dateToIso(new Date(props.time.valueOf())), …)`，即按**点击位置换算出的时间**取日期，于是点文字中间打开的是 12/14（周一）的菜单。v26 的代码里没有任何按标签取日期的逻辑（`clickedAxisDay` / `axisLabelDay` 只存在于未提交的工作区改动中），所以这是 v26 线上真实存在的缺陷。证据：`test-report.md`「第 2 轮交接状态 → 已知问题 K1」；截图 `r2-10-week-lines-all-dates.png`（周日列出现、标签比格子宽）、`r2-11-week-lines-8w.png`（压缩后周日标签更挤） | 按 `rounds/round-1/plan.md` 第 2 节方案 A 落地（已在进行：`js_header_mark.html:95-111` 的 `clickedAxisDay` + `js_week_grid.html` 的 `axisLabelDay`），随 v27 发布；发布后按 plan 第 6 节 T1–T3 复测：点「日 13→」左/中/右都开 12/13、点「一 14」开 12/14、8 周/季度刻度与不勾选时行为不变、表头外观零变化 |

## 建议（不阻塞）

| ID | 角度 | 严重度 | 问题 | 建议动作 |
|---|---|---|---|---|
| R2-1 | 用户体验 | 低 | 拖动保存成功后，悬浮卡上的「有效 ETA」还是拖动前的值：`js_schedule_edit.html:449-450` 只更新条块和「有效 ETA」标记（`refreshReleaseFlag`），没有重建悬浮卡内容。截图 `r2-40b`（toast「同步为 12/13」，悬浮卡仍写「有效 ETA 12/12」）、`r2-41a`（toast 同步为 12/12，悬浮卡写 12/13）、`r2-43`（toast 同步为 12/13，悬浮卡里 Chris 仍是 12/9–12/12） | 保存成功后若悬浮卡仍在显示，重算一次或直接关掉；或改成鼠标重新移入才显示，避免和 toast 打架 |
| R2-2 | 用户体验 | 低 | 信息栏同时手改「预计发布」+ 改明细时，toast 里的「明细结束 X 晚于有效 ETA Y」用的是**写入前**的 ETA：`ScheduleWrite.js:142` 在 `writeFieldChanges_`（`DrawerWrite.js:77-81`）之前算。于是手填的 ETA 如果正好从「早于明细结束」改成「晚于明细结束」，会照旧报红字且 Y 是旧值；反之也可能该报不报 | 该分支（`manualRelease`）用字段写入后的 ETA 重算 warning，或者干脆不显示 warning；本轮未实测，建议和「信息栏同时手改」补测一起验 |
| R2-3 | 用户体验 | 低 | 撤销把 N 清空时（原状态 N、O 都为空，脚本拖后写了 N，撤销又把 N 清空），`js_schedule_edit.html:382` 的 `refreshReleaseFlag` 只在 `item.effectiveEta` 有值时才更新标记，为空时旧的「有效 ETA」标记会留到下一次后台刷新（6–14 s）才消失 | `effectiveEta` 为空时把该条 FLAG 从 `TL.itemSet` 里删掉 |
| R2-4 | 可核查性 | 中 | `r2-19-view-default-restored.png` 里时间轴整块是空白：只剩 5 张周卡片（12/1–1/2），没有泳道、没有刻度、没有条块，页面「更新于 15:56」。而 test-report 第 14 项把这一格记为「通过」。截图无法佐证「通过」，也无法排除是「截图时机太早」还是「改回设置后时间轴没渲染」 | 复跑该步（改回 1/3 → 等版本检查换数据 → 新开页面）并重截图；**若复现，按阻塞处理**，同时抓 console 与 `TL.timeline` 初始化状态 |
| R2-5 | 可核查性 | 低 | test-report 第 16 项写「候选有『全组（5 人）』」，但 `r2-27a-group-candidate.png` 里 Tech Owner 是一个**空**输入框，看不到候选列表；候选实际来自 `<datalist>`（`js_dialogs.html:310-323`），截图不可能拍到未展开的 datalist | 报告里把这句改成「代码依据：js_dialogs.html:320-322」，或补一张展开候选的截图，避免下次审查再对不上 |
| R2-6 | 维护性 | 低 | 一次性/调试函数长期留在线上：`ScheduleEtaSync.js:153`（`maintenanceSyncRelease`，会按 D28 规则批量写发布日）、`:181`（`debugReleaseMismatch`，只读）。两者都有 `requireAdmin_` 保护，管理员误跑一次也会写正式数据 | 保留代码但写进 `handover/`：只在上线同步时手动运行，运行前先跑只读的 `debugReleaseMismatch` 看命中清单 |
| R2-7 | 编码约束 / 对外文案 | 低 | 写进变更日志的原因文案里带内部决策编号：`ScheduleEtaSync.js:21` → 「上线后一次性同步：排期明细结束日变化，同步发布日期（D28）」，已经落到变更日志第 146 行，主人和同事在表里能直接看到「D28」 | 以后这类文案不写决策号（如「上线后一次性同步发布日期」）；已写入的那一行保持不动 |

## 截图核对

66 张全部用文件读取打开看过，没有打不开的。逐条如下（图名省略 `screens/r2/` 前缀）：

| # | 截图 | 实际看到的内容 |
|---|---|---|
| 1 | `r2-00-open-default.png` | 首次打开：窗口 12/1–1/2，表头只有一…六（未勾显示全部日期），5 张周卡片，最后一张标「本周」，更新于 15:28 |
| 2 | `r2-01-settings-open.png` | 设置弹窗刚出现，「汇总邮件 / 显示范围 / 人员与权限 / 数据源」四页签，底部「正在读取最新设置…」 |
| 3 | `r2-02-settings-5clicks.png` | 连点 5 次后仍只有 1 个设置弹窗，底部变成「设置读取于 15:33」 |
| 4 | `r2-03-add-5clicks.png` | 只有 1 个「新增需求」弹窗，Function 显示「（不填）」、Priority 已填 |
| 5 | `r2-03-calendar-5clicks.png` | 只有 1 个「工作日历」弹窗，「已有的例外（1）」= 1/1（五）待定 全员 等 HR 通知 |
| 6 | `r2-03-delay-5clicks.png` | 只有 1 个「修改延期」弹窗；右侧同时开着 861「[TEST] ux3 r2 归档」的信息栏 |
| 7 | `r2-03-loaddetail-5clicks.png` | 只有 1 个 Chris Li 负载明细弹窗（可用 5 天、排期 0 天、负载 0%） |
| 8 | `r2-04-people-page.png` | 人员与权限页 25 行，姓名/全名/邮箱/角色/每周天数/分组/删除都在，邮箱完整显示、无横向溢出，「全组」分组说明在下方 |
| 9 | `r2-05a-people-add-filled.png` | 新行「TestUx3 / [TEST] Ux3 / test.ux3@yamibuy.com / 业务 / 5」带「新」标记，待保存 |
| 10 | `r2-05-people-add.png` | 保存后回到列表，右下 toast 是「…按新设置显示」（UX4-7 文案） |
| 11 | `r2-06-people-guard-self-role.png` | 把自己角色改成「技术」→ 红字「不能把自己改成非管理员」，「保存」变灰 |
| 12 | `r2-06b-people-guard-delete-self.png` | 点自己那行的「删除」→ 红字「不能删除自己」 |
| 13 | `r2-06c-people-conflict.png` | 冲突提示「配置页已被他人修改，已换成最新内容，请重新修改」，行内已换成 MCP 写过的值（技术 / 4 天） |
| 14 | `r2-07-people-email.png` | 填 gmail → 「邮箱格式不对，只接受 @yamibuy.com 和 @yami.com：test.ux3@gmail.com」 |
| 15 | `r2-08-datasource.png` | 数据源页列出两张测试表名称与链接，写明「切换到正式表属于 P5，需要单独实施」，没有可操作控件 |
| 16 | `r2-09-week-lines.png` | 默认 5 周：5 条周分隔线 + 交替底色，周卡片标题带「（周二–周六）」 |
| 17 | `r2-10-week-lines-all-dates.png` | 勾「显示全部日期」后表头出现周日列（周日与一/三/五交替出现），周分隔线仍在每个周一，5 段底色不变；周日标签明显比格子宽 |
| 18 | `r2-11-week-lines-8w.png` | 8 周：8 张周卡片（到 1/26–1/30）、8 条周线，表头降级成纯数字 + 月份标签 |
| 19 | `r2-12-header-menu.png` | 点「三 16」弹出表头菜单：全员（放假/调休上班/待定）、个人（加班/请假 + 选人）、备注、「要标周日、周一先勾显示全部日期」说明 |
| 20 | `r2-13-header-marked.png` | 标记后 12/16 那列变灰斜纹，表头出现「假」 |
| 21 | `r2-14-header-saved.png` | 保存后 12/15 周卡片可用天数从 1.3/25 降到 1.1/20，表头「16 假」保留 |
| 22 | `r2-14d-sunday-workday-all-dates.png` | 勾着全部日期时 12/13（日）、12/14（一）标「上班」，两列变浅黄，12/15 周可用 2.8/30 |
| 23 | `r2-14e-sunday-monday-workday.png` | 周日、周一同时标上班：表头用「13 班」「14 班」紧凑写法，「16 假」仍在 |
| 24 | `r2-14e-sunday-workday-hidden-off.png` | 取消勾选后 14（一）仍带「班」标记、不是隐藏状态，说明额外上班日不会被隐藏规则吃掉 |
| 25 | `r2-14f-delete-menu.png` | 12/14 的菜单里出现「这一天的标记：调休上班 全员 [TEST] ux3 r2 删除」 |
| 26 | `r2-14g-sunday-only-workday.png` | 删掉 12/14 后只剩 12/13 的上班色，toast「已删除标记」，12/15 周仍是 2.8/30 |
| 27 | `r2-15-help.png` | 使用说明弹层：周分隔、R10、周日「→」含义、表头标记、显示范围（含 R32 的年代）几段都在 |
| 28 | `r2-16-view-settings.png` | 显示范围页签：日常 2/4、例会回顾 2/3，说明「本页点『今天』立即生效」 |
| 29 | `r2-16b-view-saved-toast.png` | 保存后 toast「已保存。本页点「今天」立即生效；新打开的页面和其他人约 1 分钟后生效」 |
| 30 | `r2-17-open-with-setting.png` | 新开页面按 2/4 打开（11/24–1/9），窗口与设置一致 |
| 31 | `r2-18-today-button.png` | 手动缩放后点「今天」，窗口回到设置范围（11/24 起） |
| 32 | `r2-18b-keep-range.png` | 手动 8 周 + 右移（12/22–2/11）后刷新、切页签都不跳回，范围保留 |
| 33 | `r2-19-view-default-restored.png` | 改回 1/3 后新开页面：周卡片是 12/1–1/2，**但时间轴区整块空白**（无泳道、无刻度）——与 test-report 第 14 项「通过」不符，见建议 R2-4 |
| 34 | `r2-20a-archive-confirm.png` | 改成「6.已完成」时弹确认「会立即归档到 Closed OP，确认吗？」 |
| 35 | `r2-20-archived-admin.png` | 归档后信息栏标「已归档」，只剩完成日期 / Tech Owner / Comment 三个可改项 + 「重新打开」 |
| 36 | `r2-21-archived-saved.png` | 三个字段都出现「已改」，状态行「时间轴已更新，正在写入表格…」 |
| 37 | `r2-22-archived-conflict.png` | Comment 冲突：「表格里已被他人修改（[TEST] ux3 r2 MCP），再点『保存』会改成你填的值」，输入框标红 |
| 38 | `r2-23-reopen-dialog.png` | 「重新打开」确认框：编号不变、按 Priority 回 Developing、完成日期清空（日志留原值） |
| 39 | `r2-24-reopened.png` | 重新打开后卡片回到 Jun Qu 泳道、没有「已归档」角标，周卡片计数随之变化 |
| 40 | `r2-27a-group-candidate.png` | 862 信息栏：Tech Owner 是**空**输入框，下方提示「多人用 / 隔开，必须是配置页里的人」；看不到「全组（5 人）」候选（见建议 R2-5） |
| 41 | `r2-27-group-load.png` | 862 设成全组后，Chris / Jun / Luke 三条泳道都出现该卡片，各人负载百分比明显上升 |
| 42 | `r2-27b-group-load-scrolled.png` | 往下滚还能看到 Nikki Ma、Perry Wang 泳道也有该卡片（共 5 条），负载随之变化 |
| 43 | `r2-28-group-691.png` | Chris Li 11/10 周负载明细：「本周构成」里有 691 Zone Picking Phase 2 - Sorting Improvement · 5 天，负载 100% |
| 44 | `r2-29-meeting-button.png` | 例会页：按钮「例会回顾：过去 2 周 + 未来 3 周」、三张对比卡片（都是 0）、未来 4 周按人表 |
| 45 | `r2-30-meeting-review.png` | 点击后切到时间轴并最大化（右上「退出最大化」），范围 11/24–1/2 |
| 46 | `r2-31-add-no-function.png` | 新增表单填了 Priority、不选 Function：提示「这条需求会放进 Developing，建议选择 Function（可以先不选）」，「添加」可点 |
| 47 | `r2-33-drag.png` | 拖 863 时悬浮卡：状态 4.开发中、计划开始 12/9 · 有效 ETA 12/12、Luke Yang 12/9–12/12 · 投入 2 天、人天 2，理由是「与周期重叠、开发中、测试中」 |
| 48 | `r2-34-drawer-save.png` | 863 信息栏：确认截止 2026/12/11 带「已保存」标记，预计发布 2026/12/12 下是 Q2 说明，toast「已保存」 |
| 49 | `r2-35-maximize.png` | 最大化后只剩时间轴与周卡片，右上「退出最大化」 |
| 50 | `r2-36a-kanban-dragging.png` | 状态看板：863 卡片被拖住、落在「4.开发中」列并高亮 |
| 51 | `r2-36-kanban-drop-saving.png` | 松手后卡片在新列、虚线框带「保存中」 |
| 52 | `r2-36b-kanban-saved.png` | 保存完成：卡片显示 有效 ETA 12/12、确认截止 12/11、人天 2 |
| 53 | `r2-36c-kanban-conflict.png` | 冲突：右下红字「此需求已被他人修改，正在读取最新数据…」，卡片 有效 ETA 已变成 MCP 写的 12/20 |
| 54 | `r2-36c-kanban-conflict-saving.png` | 冲突后卡片仍在「保存中」（虚线），值已是 12/20、计划开始 12/10 |
| 55 | `r2-37-role-tech.png` | 技术角色：页头没有「日历」「设置」；归档行信息栏显示「已归档的需求只有管理员能修改…」，没有编辑框和「重新打开」 |
| 56 | `r2-38-role-biz.png` | 业务角色：只有「确认截止」可改（提示「业务只能改自己需求的确认截止时间」），保存按钮不可用，状态/计划开始/预计发布只读 |
| 57 | `r2-40a-release-drag-later-local.png` | 863 往后拖：条块已在 12/13、标「保存中」，此时还没有 toast（本地先行） |
| 58 | `r2-40b-release-drag-later-saved.png` | 保存后 toast「已保存，发布日期同步为 12/13」+「撤销」；悬浮卡仍是旧值（见建议 R2-1） |
| 59 | `r2-41a-release-drag-earlier.png` | 往前拖后 toast「已保存，发布日期同步为 12/12」+「撤销」 |
| 60 | `r2-41b-release-drag-earlier-undo.png` | 撤销后条块回原位，toast「已撤销，发布日期恢复为 12/13」 |
| 61 | `r2-42a-release-undo-empty.png` | 864（N=12/11、O 空）拖后 toast「已保存，发布日期同步为 12/12」 |
| 62 | `r2-42b-release-undo-empty-undo.png` | 撤销后 toast「已撤销，发布日期恢复为 12/11」，悬浮卡 有效 ETA 12/11（O 已清空、回到 N） |
| 63 | `r2-43-release-multi-max.png` | 862 全组只动 Chris 一段（结束 12/13）：toast「已保存，发布日期同步为 12/13」，说明取的是最晚结束日 |
| 64 | `r2-44-release-drawer-eta-empty.png` | 864 信息栏把明细结束改成 12/15：「预计发布」框变成 2026/12/15，toast「已保存，发布日期同步为 12/15」 |
| 65 | `r2-45-release-conflict.png` | 他人已改发布日时拖动：右下红字「此需求已被他人修改，已刷新」，条块回到原位（12/9–12/12） |
| 66 | `r2-46-release-risk.png` | 风险清单：确认逾期 0、开发逾期（技术侧）5、没有 ETA 0、没有负责人 0、新需求未排优先级 2、排期明细超出发布日期 **0** |

**打不开 / 与 test-report 不符**：
- 没有打不开的图。
- 与 test-report 描述不符的 1 处：`r2-19-view-default-restored.png`（test-report 第 14 项记为「通过」，但图上时间轴是空的），见建议 R2-4。
- 描述超出截图能证明范围的 1 处：`r2-27a-group-candidate.png`（第 16 项写「候选有『全组（5 人）』」，图上 Tech Owner 是空框），见建议 R2-5。

## 与第 1 轮审查的对照

| ID | 状态 | 依据 |
|---|---|---|
| UX4-1 人员与权限页可读性（弹窗太窄、邮箱看不全、删除换行） | 已修 | `css_ux3.html:50-58`（`.form-box.wide.set-box` 宽 1180 px、`.people-scroll` 限高、「删除」列有最小宽度）；截图 `r2-04-people-page.png`（25 行、邮箱完整、无横向溢出） |
| UX4-2 显示范围保存后「什么时候生效」不清楚 | 已修 | `ConstantsUiUx3.js:83`（「已保存。本页点「今天」立即生效；新打开的页面和其他人约 1 分钟后生效」）、`js_settings.html:218-229`（保存后 `refreshQuietly(true)`）；截图 `r2-16b-view-saved-toast.png`、`r2-17-open-with-setting.png`（33 s 后新页面已按新设置） |
| UX4-3 「全组」负载的截图证据缺失 | 已修（证据补齐） | 截图 `r2-27-group-load.png`、`r2-27b-group-load-scrolled.png`（5 条泳道各 2 天）、`r2-28-group-691.png`；候选来源见 `js_dialogs.html:320-322`（候选本身未入镜，见 R2-5） |
| UX4-4 「调休上班 全员」在显示全部日期场景没实测 | 已修（已补测） | 截图 `r2-14d`、`r2-14e`、`r2-14e-sunday-workday-hidden-off.png`（取消勾选后 14（一）仍显示上班）、`r2-14f`、`r2-14g`（删除后日历回 1 行） |
| UX4-5 周日、周一的「→」标注 | 已修（主人选 a） | `js_week_grid.html:223-226`：非周日的日期直接返回空串，只有周日才返回 `<span class="wk-next">→</span>`；`ConstantsUiUx3.js:92`（`→` 与「周日的加班 / 调休计入下一周」同一句悬停说明）。截图里刻度压缩后箭头字形很小（`r2-09`、`r2-10`、`r2-11`），只能确认周日列存在、周一列没有 `→`；test-report 第 10 项记录为「只有『日 13→』『日 27→』带箭头」 |
| UX4-6 表头状态字拥挤 | 已修 | `js_week_grid.html:78-96`（完整 → 省星期 → 圆点三级降级）、`ConstantsUiUx3.js:41`（最小间距常量）；截图 `r2-11-week-lines-8w.png`（表头只剩数字）、`r2-13/r2-14`（「16 假」紧凑写法） |
| UX4-7 保存后「按新设置显示」的文案与实际生效时间不一致 | 已修 | `ConstantsUiUx3.js:88`（「已保存，看板约 1–2 分钟后按新设置显示」）；截图 `r2-05-people-add.png` |
| UX4-8 显示范围保存后参数没落到配置页 | 已修 | `ViewSettings.js:71-73`+ 参数块追加逻辑；`test-report.md` 4.1（参数块新增「默认显示过去周数 = 1」「默认显示未来周数 = 3」）与 R2 清理表（参数 1/3/2/3） |
| N2 对照表第 9 节证据指向错测试项 | 已修 | `verification/decision-traceability.md` 第 9 节：D27 指向「test-report T6、T8」，R31/R32 指向「test-report T6」，U10 指向 T5（不再是错的 T 编号） |
| S3 冲突提示「已刷新」在刷新失败时也在说刷新成功 | 已修 | `js_api.html:54-56`（按 `QUIET.failed` 决定文案）、`ConstantsUiUx3.js:118`（失败文案「读取最新数据失败，请点「刷新」」）；截图 `r2-36c-kanban-conflict.png` 是成功路径，失败路径未入镜 |
| N1 线上 HEAD 可能被覆盖 | 已关闭（不补） | 主人答复：同事可能轻改过，不补回；本次不再评估 |
| S1（状态看板拖卡片） | 已测，含失败退回 | 截图 `r2-36a`、`r2-36`、`r2-36b`、`r2-36c`、`r2-36c-kanban-conflict-saving.png` |
| S2（时间轴拖动落位与耗时） | 已测 4 次成功 | 截图 `r2-33-drag.png`；耗时见 test-report 第 19 项（4.9–7.1 s，属平台固定开销） |

## 未覆盖项

| # | 没法确认的东西 | 原因 / 备注 |
|---|---|---|
| 1 | 信息栏「同时手改预计发布 + 改明细」时以手填为准、且不同步 | 没有实测（test-report 已标注没测）。本报告只能按 `DrawerWrite.js:59-65` 的代码路径判断「符合设计」，实际提示与日志未验证；建议 R2-2 也建立在这条路径上 |
| 2 | 拖到别人泳道换人 + 同时触发发布日期同步（人员变更与 N/O 同一次保存） | 没有实测。代码上 `syncOpListFromSchedule_`（`ScheduleWrite.js:283-316`）与 `syncReleaseFromSchedule_` 顺序执行，未发现互相覆盖，但没有真实数据验证 Tech Owner/人天/N/O 三处同时改对 |
| 3 | 删掉「另一位唯一管理员」是否被允许 | 配置页当时只有 William 一个管理员，没测；服务端规则见 `PeopleAdmin.js:246-262`（本轮 plan 场景 ① 已排入补测） |
| 4 | S2 第 1 次拖动失败的真实原因 | 走查判断是脚本没抓到条块（-94 px、无提示），没有进一步证据；本轮 plan 场景 ④ 已排入补测 |
| 5 | 表格清理结果（OP List 92 条、Closed OP 483 行、透视表 441/441、配置 25 人…） | 本次是离线只读审查，没有连表格复核，只能引用 `test-report.md` 的 R2 清理表。若要不依赖自述，需要有人再读一次表 |
| 6 | `r2-19` 那个空白时间轴是不是真缺陷 | 只看到静态截图，无法判断是截图时机还是渲染问题；需要用同一环境复跑（见建议 R2-4） |
| 7 | 后台刷新、快照、日历顺延（`dailyJob`）、汇总邮件、发布日同步之外的其他 v22 之前功能是否逐条未退化 | 本次只抽查了权限、正式表拦截、冲突检测、发布日同步；其余按 test-report 第 2 轮第 22–24 项与 R2 通用回归结论引用，没有逐条重读代码 |
| 8 | K1 修复本身是否正确（工作区未提交的 `clickedAxisDay` / `axisLabelDay`） | 不在本次审查范围（属本轮第 2 项），只确认了 v26 里没有这段逻辑，所以 K1 在 v26 上成立 |
