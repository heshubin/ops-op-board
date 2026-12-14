# Ops × Tech 看板第三轮体验改进（ux3）实施计划

- 作者：William.He（计划整理：Kiro）
- 日期：2026-12-08 17:59（中国时间，shell 获取）
- 依据：设计文档 `2026-11-30-ops-op-board-design.md`（D1–D23）、`workflow/plan.md` 第 1 节（Q1–Q8、R1–R23）、`workflow-ux/decisions.md`（U1–U7、R24–R26）、`workflow-ux/review.md` / `review.json`（B5、UX3-1…REG-N2）、`ux-test/ux-retest-report.md`、`data-import/import-report.md`、本目录 `setup.md`（备份和数据基线），以及 `src\` 当前代码（与线上 v18 对应）。
- 范围：只改 `d:\code\kiroWP\docs\active\ops-op-board\src\`，推送到 Apps Script 项目 `1T__5Fh_EXh6qlZsos_48W78pkuaIPQAiaY4_k5I_S8w6O_At8IWFd_SC`，只更新部署「Ops Board 测试」（现在 v18）。「PD 看板 应用」（v1）不动；正式表 `1HrfnB-…` 禁止读写；`src-v18-backup\` 不改。
- 工作流：**不拆 FEAT**。现有的 build-loop（code → test → 两份审查）正好对应本计划：code 步骤做第 4 节第 0–12 项，test 步骤做第 4 节第 13–15 项和第 5 节测试。
- 状态：**定稿**（2026-12-08）。第 1 节两个待决问题主人已答复：第 3 项选 A1，第 5 项选 a；例会回顾周数单独设置，主人无异议。答复原文见第 1.3 节，第 2、3、5 节已按答复写定。

---

## 1. 待决事项与主人答复

### 1.1 第 3 项：周卡片的日期范围和「周一到周日」表头放在一起会不会让人困惑（已查代码）

- 周卡片标题只写周二日期：`js_admin_load.html` `renderTeamStrip` 用 `ADT.LOAD_WEEK_PREFIX + fmtMd(weekIso)`，显示「周二 12/8」；泳道头负载小方块 `loadChip` 只写「12/8」；点开的负载明细 `openLoadDetail` 写「周二 12/8–12/12」；例会表 `renderMeetingPlan` 写「W1 12/8–12/12」。
- 统计周按 R10：`weekStartOf`（前端）和 `weekStartIso_`（服务端）把周日、周一算进下一个周二那一周。
- **默认隐藏周日、周一时不会困惑**：隐藏段是「周日 0 点到周二 0 点」，周一 0 点的分隔线落在这一段里，画出来就在周六和周二之间。表头每周看到的正好是周二到周六，和周卡片完全对得上。
- **显示周日时会对不上**（勾「显示全部日期」，或者某个周日标了调休上班、加班）：周日排在表头这一周（周一到周日）的最后一格，但它的产能和负载按 R10 算进下一周的卡片。例如 12/13（周日）Perry 加班：表头里在 12/7–12/13 这一周，多出的 1 天却出现在「周二 12/15」的卡片里。另外今天是周日时，表头高亮的本周和卡片上的「本周」相差一周。周一没有这个问题：周一在表头和统计里都属于后面那个周二的周。
- 结论：会让人困惑，但只在显示周日时出现。已按要求用 warning 提出三个方案（A1、A2 不改口径，B 改 R10），见 1.3。

### 1.2 第 5 项：打开看板时用管理员设置的范围，还是本人浏览器里上次的范围

- 现在（设计 §8.1、`js_timeline.html` `ensureTimeline`）打开看板会恢复本人上次缩放、滚动到的范围（`VS.window`，localStorage）。
- 简报说「打开看板、点『今天』都按这个设置显示」，又说「每个人手动缩放或滚动后的视图，仍然存在各自浏览器里」。两句放在一起有两种做法，会改变设计 §8.1「记住每个人上次的视图（……范围……）」的行为，所以一起请主人选：
  - a（推荐）：打开看板、点「今天」一律按设置。手动缩放、滚动在这次打开期间一直保留（后台刷新、切标签页都不跳回），分组、筛选、周卡片折叠仍存在各自浏览器里；下次打开按设置。
  - b：浏览器里有本人上次的范围就沿用（现在的行为），第一次打开、清过浏览器数据、点「今天」时按设置。

### 1.3 主人答复原文

2026-12-08，经编排会话转达：

> 主人答复：第一项选 A1，第二项选 a。
>
> - A1：统计口径和 R10 都不变。周卡片、负载小方块、负载明细里写明统计范围，例如「12/8–12/12（周二–周六）」。显示出来的周日、周一表头加一个小标记，悬停时提示「周日、周一的加班 / 调休计入下一周」。页面帮助里也写一句。
> - a：打开看板和点「今天」，一律按设置里的「过去 N 周 + 未来 M 周」显示。本次打开期间，手动缩放、滚动的结果要一直保留，后台刷新和切换标签页都不能让它跳回去。分组、筛选、周卡片折叠仍各自存在本人浏览器里。下次打开时再按设置显示。
> - 例会一键回顾的周数单独设置，默认过去 2 周、未来 3 周，这个安排主人知道了，没有异议。
>
> 请把计划定稿，继续往下做。

落到计划：U9 写定 A1（第 2 节、第 3 节第 3 项），R32 写定 a（第 2 节、第 3 节第 5 项），D27 例会回顾周数单独设置不变。这两项都不改变 D1–D23、Q1–Q8、R1–R26、U1–U7 的统计口径；a 改写了设计 §8.1「记住每个人上次的视图」里的「范围」一项，主人已同意。

---

## 2. 本轮新增或改动的决策（编号接在 D23、R26、U7 之后）

| # | 决策 | 关系 |
|---|---|---|
| D24 | 管理员可以修改已归档（Closed OP 里脚本归档、完成日期有值）的需求：完成日期、Tech Owner、Comment，写入 Closed OP，记日志、做冲突检测；可以「重新打开」：选目标状态 1–5，把这行从 Closed OP 移回 OP List 的 Developing，按优先级排序，记日志 | 新增。D4「6.已完成立即归档」不变；R1、R5、U1、R17 不变 |
| D25 | Tech Owner 支持分组：配置页人员表新增「分组」列（H 列，多个组用 / 隔开）。Tech Owner 写的是组名时，展开成组员，人天按人数平均分给每个人，计入各自负载；分组在「人员与权限」页维护。初始分组「全组」= Chris Li、Jun Qu、Luke Yang、Nikki Ma、Perry Wang | 扩展 R8（见 R27），D7 的平均分配规则不变 |
| D26 | 「设置」里新增「人员与权限」页（只有管理员）：增删人员，改全名、邮箱、角色、计入产能、默认每周天数、分组，写入辅助表格「配置」页，记变更日志；「数据源」页只显示当前连接的测试副本和辅助表格（名称和链接），注明「切换到正式表属于 P5，需要单独实施」 | 落实设计 §9「配置只有管理员」，D9 不变 |
| D27 | 默认显示范围可设置：「默认显示过去 N 周、未来 M 周」，管理员设置、全员共用，默认 1 和 3（即现在的效果），存配置页参数块。例会一键回顾的周数**单独设置**（「例会回顾过去周数」默认 2、「例会回顾未来周数」默认 3），在同一个「显示范围」页里 | 改写设计 §8.1 默认范围；D22 周期（本周起 4 周）不变 |
| U8 | 弹窗点击后立即出现、打开期间不重复打开：所有 `#form-modal` 弹窗（设置、日历、修改延期、新增需求、负载明细、重新打开）统一走 `openFormModal`，已开着就忽略；「设置」先显示缓存（快照里给管理员的 `adminSettings`，或上一次读到的设置），后台再调 `apiGetSettings` 刷新，没改过的页换成新值 | 新增 |
| U9 | 时间轴表头和格线按周一到周日划分：每周起点一条较深的竖线（贯穿表头和泳道），表头每周底色交替。只改显示（主人选 A），产能、负载、周卡片口径不变，R10 不变；周日周一默认隐藏不变。周卡片标注按 A1：周卡片、负载小方块、负载明细写明统计范围「12/8–12/12（周二–周六）」；显示出来的周日、周一表头加小标记，悬停提示「周日、周一的加班 / 调休计入下一周」；页面帮助里写同一句 | 新增 |
| U10 | 管理员单击时间轴日期表头，弹出小菜单直接标记放假、调休上班、待定（全员），或选人后标加班、请假，也能删除这一天已有的标记；标记后表头马上显示状态字（假、班、加、请、?），后台写工作日历页。右键表头、「日历」按钮照旧可用。页面「ⓘ」改成可点开的帮助，写明这些操作 | 扩展设计 §7「入口」 |
| U11 | 新增需求放进 Developing 时，未选 Function 只在 Function 旁提示，不拦截提交（B5，恢复设计 §8.5 和 `workflow/plan.md` 第 15 项的行为） | 撤销 v17 的硬拦截 |
| R27 | 分组细则：组名不能和任何人员的姓名、全名、邮箱前缀、全名第一个词相同；组员必须是技术或管理员角色；Tech Owner 里组名和人名混写时展开后去重；工作日历的人员、排期明细的人员不接受组名（仍要求具体的人）；看板写回 Tech Owner 时保留组名原样；数据问题里组名不再算「无法识别的人名」 | 扩展 R8、R9 |
| R28 | 人员与权限的防护（服务端为准，前端同样提示）：保存后至少要有一个管理员；不能删除自己、不能把自己改成非管理员、不能改自己邮箱 @ 前的部分；邮箱必须是 `@yamibuy.com` 或 `@yami.com`，@ 前部分全表唯一（身份按 @ 前部分识别，R7）；姓名必填、全表唯一，已有人员的姓名不能改（排期明细和日历按姓名存）；角色只能是管理员、技术、业务；计入产能 Y/N；默认每周天数 0–7；带打开时的版本号保存，配置页已被他人改过就拒绝并给出最新内容 | 新增 |
| R29 | 改归档行：只认 Closed OP 里完成日期有值的行（U1），按编号定位，同编号多行拒绝（同 R6）；完成日期必填且是合法日期（清空会让这行从看板消失、排期明细失去挂靠，R17）；Tech Owner 校验同 OP List（可以写组名）；Comment 单行、不超过 500 字；带旧值做冲突检测；有排期明细时 Tech Owner 由明细维护，前端锁定（和 OP List 相同） | 新增 |
| R30 | 重新打开：目标状态只能是 1–5；OP List 里已有同编号时拒绝；保留原编号，不发新号（D21 不变）；按表头把 Closed OP 这一行映射回 OP List 的同名列，OP No. 复制富文本保留链接，完成日期不带回（日志记旧值）；Closed OP 只删这一行 A–R 数据列的单元格并让下面的行上移，**不删整行**，不动 T、W 两个透视表；排期明细、延期标注按编号保留；写完排一次序（D2） | 新增 |
| R31 | 显示范围参数：配置页参数块新增「默认显示过去周数」「默认显示未来周数」「例会回顾过去周数」「例会回顾未来周数」四个参数。没有这一行或值不合法时按默认值；第一次保存时在参数块末尾自动追加参数行。范围：过去 0–4 周（负载只算到本周期前 4 周，`LOAD_PAST_WEEKS`）、未来 1–8 周 | 新增 |
| R32 | 打开看板时的范围（第 5 项，主人选 a）：打开看板和点「今天」一律按设置的「过去 N 周 + 未来 M 周」；本次打开期间手动缩放、滚动的结果一直保留，后台刷新、切换标签页都不跳回；范围不再存进浏览器，分组、筛选、周卡片折叠仍存在本人浏览器里；下次打开再按设置 | 改写设计 §8.1「记住每个人上次的视图」里的「范围」，主人已同意 |

**例会一键回顾周数的选择**：单独设置（默认过去 2 周、未来 3 周）。理由：主人要的例会视图是「过去 2 周加未来 3 周」（原始消息 8：「主要是过去两周和接下来两到三周的事情」），而日常默认是过去 1 周、未来 3 周（现在的效果）。沿用第 5 项的设置，例会按钮就只能显示过去 1 周，要么达不到例会的要求，要么逼管理员改日常默认。两组数放在同一个「显示范围」页，管理员一处维护，全员共用。

---

## 3. 第 1–7 项改动点

记号：前端 = `*.html` 片段；后端 = `*.js`。所有写接口第一步 `requireAction_`（R22），写入都在 `withScriptLock_` 里（自动 `markSnapshotDirty_`），日志用 `appendChangeLog_`，来源 = 看板。

### 第 1 项：弹窗立即打开、不重复打开（U8）

- **问题根因**（`js_admin_panels.html` `openSettingsDialog`）：点击时先 `mask.innerHTML = ''`，等 `apiGetSettings` 返回（2–4 秒）才 `appendChild` 和 `mask.hidden = false`。连点几次就发出几次请求，每次返回都往同一个弹层里追加一个 `.form-box`，于是出现多个窗口。其他弹窗（日历 `openCalendarDialog`、修改延期 `openDelayDialog`、新增需求 `openAddForm`、负载明细 `openLoadDetail`）是同步画的，遮罩出现后鼠标点不到按钮，但用程序连续调用（或右键表头时弹层已开）仍会重建，没有防重。
- **改法**：
  - 前端 `js_api.html` 新增 `openFormModal()`（弹层已开返回 `null`，否则清空、显示、返回 `{mask, token}`）、`closeFormModal()`、`formModalOpen(token)`。上面 5 个弹窗和本轮新增的「设置」「重新打开」都改用它；它们的「取消 / 关闭」改调 `closeFormModal()`。
  - 设置弹窗移到新文件 `js_settings.html`（`js_admin_panels.html` 删掉 `openSettingsDialog`、`submitSettings`）：点击时用缓存同步画出（缓存 = 上次 `apiGetSettings` 的结果，没有时用 `OB.data.adminSettings`，取 `readAt` 较新的），弹层顶部显示「正在读取最新设置…」，后台调 `apiGetSettings`；返回后，如果弹层还是这一次（token 相同），没改过的页换成新值，改过的页保留输入并提示「表格里的设置有更新」；失败时提示「读取失败，显示的是 hh:mm 的设置」。
  - 后端：`BoardData.js` `buildBoardBase_` 增加 `adminBase`（邮件设置、显示范围、人员表含邮箱和分组、人员表版本号、数据源名称和链接、`readAt`），`personalizeBoard_` 只给管理员放进 `data.adminSettings`，其他人删掉（和 `peopleFull` 的处理相同）。`Mail.js` `apiGetSettings` 改为返回新文件 `SettingsPanel.js` 的 `adminSettingsPayload_()`，原有字段（frequency、weekday、hour、recipients、lastPeriod、options）保持不变，新增 view、people、peopleVersion、groups、source、readAt。
- 写入：无（只读）。权限：`apiGetSettings` 仍是 `EDIT_CONFIG`（管理员）。
- **验收截图**：`ux3-01-settings-open.png`（点击后 300 ms 内截图，弹窗已显示缓存内容和「正在读取最新设置…」），`ux3-02-settings-5clicks.png`（在 frame 里对「设置」按钮连续 `click()` 5 次后，`#form-modal .form-box` 数量 = 1）。计时：从 `click()` 到 `.form-box` 出现，5 次取最小 / 中位 / 最大，目标 ≤ 300 ms。日历、修改延期、新增需求、负载明细各连点 5 次，弹窗数都是 1（截图 `ux3-03-dialogs-5clicks.png` 拼一张或分 4 张）。

### 第 2 项：人员与权限页、数据源显示（D26、R28）

- **前端**：
  - `js_settings.html`：设置弹窗分 4 页：「汇总邮件」（原内容）、「显示范围」（第 5 项）、「人员与权限」、「数据源」。
  - 新文件 `js_people_admin.html`：人员表格每行 姓名（已有人员只读，新增行可填）、全名、邮箱、角色下拉（管理员 / 技术 / 业务）、计入产能勾选、默认每周天数、分组（文字，多个用 / 隔开，候选来自现有组名）、删除按钮；底部「＋ 添加人员」「保存」。前端先按 R28 检查并标红出错的格子，服务端再检查一次。保存成功后用返回的最新人员表重画，提示「已保存，看板约 1–2 分钟后按新人员显示」（快照重建，R25）。冲突时提示「配置页已被他人修改」，表格换成最新内容，保留不了的输入写在提示里。
  - 「数据源」页：测试副本名称和链接、辅助表格名称和链接，下面一行「切换到正式表属于 P5，需要单独实施」，没有任何切换控件。
- **后端**：
  - 新文件 `PeopleAdmin.js`：`apiSavePeople(payload)`（`EDIT_CONFIG`）→ 锁 → `readPeopleTable_(aux)`（按表头读配置页 A–H 的人员行，带行号和显示值）→ `peopleVersion_` 和前端带来的版本号比较，不同就抛 CONFLICT（带最新 payload）→ `normalizePeopleRows_`（逐行整理和校验）→ `validatePeopleInvariants_(visitor, list)`（R28 的管理员、自己、唯一性、组名）→ `diffPeople_`（新增、修改、删除）→ `writePeopleTable_`（只写人员表的列，参数块 I:J 不动；行数变少时清掉多出来的人员行；没有「分组」表头时写到 H1，H1 不空就报表结构错误）→ 日志 → 返回 `adminSettingsPayload_`。
  - 新文件 `PeopleGroups.js`：分组读取和展开（见第 6 项第 2 条）。
  - `Config.js` `readConfigPeople_` 多读「分组」列成 `groups` 数组；`buildPersonLookup_` 调 `addGroupEntries_` 把组名放进查找表（键带 `group:` 前缀，不影响 `matchPersonName_`）。
- **写入**：辅助表格「配置」页人员表（A–H），不碰参数块。**权限**：`EDIT_CONFIG`（管理员），写接口现读配置页识别访问者（R22）。**变更日志**：字段写「人员与权限：姓名：字段」，新增写「人员与权限：新增」、删除写「人员与权限：删除」，旧值 / 新值写这一行的关键内容，原因「管理员修改人员与权限（D26）」。**冲突检测**：人员表版本号（配置页人员行显示值的 MD5，同 `scheduleVersion_` 的写法）。
- **验收截图**：`ux3-04-people-page.png`（人员与权限页完整列表）、`ux3-05-people-add.png`（新增 [TEST] 人员保存后）、`ux3-06-people-guard.png`（把自己改成「技术」或删除自己时的红字）、`ux3-07-people-email.png`（gmail 邮箱被拒绝）、`ux3-08-datasource.png`（数据源页）。

### 第 3 项：每周分隔线（U9，只改显示）

- **前端**新文件 `js_week_grid.html`（接在 `js_admin_viewfix.html` 之后，重新赋值 `onTimelineChanged`，先调原来的，再调 `drawWeekGrid()`）：
  - 可视范围前后各多算一周，对每个周一 `M`：起点 = `M` 显示时用 `M`，否则用周二（`VS.showAllDates` 或 `CAL.extra[M]` 决定周一是否显示；周二从不隐藏）。用 `TL.timeline.body.util.toScreen` 换算横坐标，和 `positionWeekBand` 同样的做法。
  - 在 `.vis-panel.vis-background.vis-vertical`（vis 画竖格线的那层，贯穿上下表头和泳道）里放 `div.wk-line`（每周起点一条较深的线）；在 `.vis-panel.vis-top` 里放 `div.wk-band`，按周序号奇偶交替底色，放在 `cur-week-band` 下面（本周的粉色高亮保留）。节点复用，不每次重建；`pointer-events: none`。
  - 统计口径不动：`weekStartOf`、`weekStartIso_`、`Load.js` 的计算不改。
  - 标注按主人选的 A1（`js_admin_load.html`）：新增 `weekRangeLabel(weekIso)` = 「12/8–12/12（周二–周六）」（周二到周二 + `WORK_WEEK_LAST_OFFSET`，文字常量放 `ConstantsUiUx3.js`）；`renderTeamStrip` 卡片标题、`loadChip` 的 title（`loadTitle` 第一段）、`openLoadDetail` 的「周」一行都改用它。负载小方块本身只有「12/8」两行小字，放不下完整范围，所以方块上保持「12/8」，悬停 title 写完整范围。
  - 周日、周一表头的小标记（`js_week_grid.html` 重新赋值 `minorLabel`，接在 `js_header_mark.html` 的版本之后）：这两天显示出来时（勾「显示全部日期」或有调休 / 加班），日期后加 `span.wk-next`（小号「→」），title = 「周日、周一的加班 / 调休计入下一周」。周日周一默认隐藏时看不到，也不需要。
  - 帮助（`js_help.html`）里写同一句，并说明「表头按周一到周日分隔，产能和负载按周二到周六统计」。
- 写入、权限、日志、冲突：无（只改显示）。
- **验收截图**：`ux3-09-week-lines.png`（默认 5 周：每周之间一条深色线，表头底色交替，周卡片和表头的周对得上）、`ux3-10-week-lines-all-dates.png`（勾「显示全部日期」：周一是每周第一格，线画在周一左边）、`ux3-11-week-lines-8w.png`（8 周缩放）。

### 第 4 项：在表头上标记放假、调休（U10）

- **前端**新文件 `js_header_mark.html`（接在 `js_week_grid.html` 之后）：
  - `TL.timeline.on('click')` 里 `props.what === 'axis'` 且 `can(EDIT_CALENDAR)` 时，按 `props.time` 取当天，在点击位置弹出小菜单 `#cal-pop`：标题「12/9（周三）」；这一天已有的标记逐条列出，每条带「删除」；快捷按钮「放假」「调休上班」「待定」（全员）；人员下拉 +「加班」「请假」；备注输入框（可不填）；「打开日历（批量）」链接到 `openCalendarDialog(日期)`。非管理员点表头不弹菜单。拖动表头滚动后的那次 click 不处理（沿用 `TL.suppressClickUntil` 的做法，按 `mouseDown` 到 `click` 的位移判断）。
  - 点了快捷按钮：先在本地 `OB.data.calendar` 里加一条（标「保存中」），调 `refreshCalendarDecor()`（`rebuildCalendarState` → 换掉 `bg:off:`、`bg:extra:` 背景条目 → `setOptions({hiddenDates})` → `redraw()`，不整体 `setData`，不闪），表头马上出现状态字；再调现有的 `apiSaveCalendar`（ADD / REMOVE），返回的 `result.calendar` 换上本地数据，再 `refreshQuietly(true)` 更新负载。失败时撤回本地这一条并提示原因。
  - 重新赋值 `minorLabel`（接在 `js_admin_calendar.html` 的版本之后）：在日期后面加状态字 `span.cal-tag`：放假「假」、调休上班「班」、加班「加」、请假「请」、待定「?」（原来的「?」改走这里，不重复）；窄刻度（超过 5 周）时只留颜色点。保存中的标记加虚线下划线。
  - 「ⓘ」帮助：新文件 `js_help.html`（接在 `js_maximize.html` 之后，重新赋值 `renderToolbar`，给 `.info-icon` 绑点击），弹出 `#tl-help`：滚动和缩放、单击 / 双击条块、拖动、每周分隔线和统计周（R10）的说明、管理员点表头标记（「要标周日、周一，先勾『显示全部日期』，或用『日历』按钮」）。日历对话框的提示 `CAL_RIGHT_CLICK` 改为「点（或右键）日期表头可以直接标记」。
  - Esc：`js_card.html` 的 `closeTopLayer` 先关 `#cal-pop`、`#tl-help`。
- **后端**：沿用 `CalendarData.js` `apiSaveCalendar`，不改。`normalizePersons_` 对日历不接受组名（R27，见第 6 项第 2 条）。
- 写入：辅助表格「工作日历」页。权限：`EDIT_CALENDAR`（管理员）。日志：沿用「工作日历」字段。冲突：日历按「日期 + 类型 + 人员」去重，重复添加跳过（现有行为）；删除时行已不在就提示「没有找到要删除的日历行」并刷新。
- **验收截图**：`ux3-12-header-menu.png`（点表头弹出菜单）、`ux3-13-header-marked.png`（点「放假」后 300 ms 内表头显示「假」、斜纹出现）、`ux3-14-header-saved.png`（写完后工作日历页多一行、负载可用天数减少）、`ux3-15-help.png`（帮助弹层）。

### 第 5 项：默认显示范围可设置（D27、R31、R32）

- **后端**新文件 `ViewSettings.js`：`readViewSettings_(params)`（四个参数，缺失或越界用默认）、`normalizeViewSettings_(input)`、`apiSaveViewSettings(input)`（`EDIT_CONFIG`，锁里读旧值、只写变了的参数，`writeOrAppendConfigParam_` 找不到参数行时追加在参数块末尾，日志「显示范围设置：参数名」，原因「管理员修改默认显示范围（D27）」，返回 `{view}`）。`BoardData.js` `computeBoard_` 把 `params` 带出，`buildBoardBase_` 增加 `viewDefaults`。
- **前端**：
  - `js_timeline.html`：`defaultWindow(weeks)` 改为 `settingsWindow(past, future)`：开始 = 本周期开始（周二）− past × 7 天，结束 = 本周期开始 + future × 7 + `WEEK_END_OFFSET_DAYS`（默认 1/3 时和现在完全相同）。按主人选的 a（R32）：`ensureTimeline` 的初始窗口一律 `settingsWindow(viewDefaults.past, viewDefaults.future)`，不再读 `VS.window`；`navigate(TODAY)` 一律用设置的范围（不再保持当前周数）。`zoomTo` 不变。
  - 本次打开期间保留手动范围：时间轴对象只建一次（`ensureTimeline` 已有 `if (TL.timeline) return`），后台刷新走 `applyBoardData → renderTimeline → setData`，切标签页只改 `hidden`，都不调 `setWindow`，现有代码已满足；实施时只需确认本轮新加的代码（分隔线、表头标记、`refreshCalendarDecor`、`afterMaximizeChanged`）都不调 `setWindow`。`onRangeChanged` 仍更新内存里的 `VS.window`。
  - `js_state.html`：`loadViewState` 不再恢复 `saved.window`，`saveViewState` 不再写 `window`（范围不存进浏览器）；`tab`、`group`、`filters`、`showAllDates`、`showAll`、`teamCollapsed`、`teamChoice` 照旧存。
  - `js_settings.html`「显示范围」页：两组数字下拉（过去 0–4 周、未来 1–8 周；例会回顾同样范围），旁边写「打开看板、点『今天』按这里显示，全员共用」。保存后更新 `OB.data.viewDefaults`，提示「已保存，下次打开或点『今天』生效」。
- 写入：配置页参数块（I:J）。权限：`EDIT_CONFIG`。日志：见上。冲突：参数按「改前值」写日志；两个管理员同时改时后写的生效（和邮件设置相同，现有只有一个管理员）。
- **验收截图**：`ux3-16-view-settings.png`（显示范围页改成过去 2、未来 4）、`ux3-17-open-with-setting.png`（新开 /exec 标签页，范围是过去 2 周 + 本周 + 未来 4 周；即使上一次手动缩放到 8 周）、`ux3-18-today-button.png`（先滚到别处，点「今天」回到设置的范围）、`ux3-18b-keep-range.png`（手动缩放到 8 周并右移两周 → 点「刷新」等「更新于」恢复 → 切到状态看板再切回 → 范围没变）。最后改回 1 / 3 并截 `ux3-19-view-default-restored.png`。

### 第 6 项第 1 条：已归档的需求能改、能重新打开（D24、R29、R30）

- **提示文字**：归档行的信息栏不再显示「你对这条需求只有查看权限」。管理员看到可改的三个字段；其他角色看到「已归档的需求只有管理员能修改完成日期、Tech Owner、Comment，或重新打开」。
- **前端**新文件 `js_archived.html`（接在 `js_drawer_save.html`、`js_admin_panels.html` 之后，重新赋值）：
  - `drawerFields`：`item.closed` 时生成三个字段定义：完成日期（date，必填）、Tech Owner（text，`people-list` 候选含组名；有排期明细时锁定，沿用 `WT.TECH_LOCKED`）、Comment（textarea 或 text，≤ 500）；`allowed = can(EDIT_ARCHIVED)`；其余走原函数。
  - `drawerFieldValue`、`applyFieldToItem`：加上 `DONE_DATE`、`COMMENT` 两个 key（归档行的 `TECH_OWNER` 用原来的 key）。
  - `saveDrawer`：`DR.closed` 时走 `saveArchivedDrawer`：`callServer('apiSaveArchived', number, changes, '')`，成功后闪「已保存」、本地更新条目、`refreshQuietly(true)`；冲突时 `DR.rebase = true`，沿用 `patchDrawerField` 的红字提示。
  - `renderDrawer`：归档行且 `can(REOPEN_ARCHIVED)` 时在字段下面加「重新打开」按钮 → `openFormModal` 弹窗：状态下拉（1.需求中 … 5.测试中，默认 4.开发中）、说明「移回 OP List 的 Developing，按 Priority 排序；完成日期会清掉（日志保留）」、「确定」→ `callServer('apiReopenArchived', number, status, {status: item.status, doneDate: item.doneDate})` → 关闭信息栏、提示「已重新打开，放进 Developing」→ `refreshQuietly(true)`。
- **后端**新文件 `ArchivedWrite.js`：
  - `apiSaveArchived(number, changes, reason)`（`EDIT_ARCHIVED`）→ 锁 → `readClosedArchived_(source)` → `findArchivedRow_`（同编号多行抛 DUPLICATE_NUMBER，没有抛 NOT_FOUND）→ `checkArchivedChanges_`（旧值和当前值比较，不同抛 `conflictError_`；新值按 R29 校验）→ `writeCell_(closed, row, key, value, isDate)`（`readClosedArchived_` 的结果和 `readOpList_` 一样有 `sheet`、`grid.fieldIndex`、`timeZone`，可以直接用）→ 日志（字段写 FIELD_LABELS，旧值取显示文字）。
  - `apiReopenArchived(number, targetStatus, expected)`（`REOPEN_ARCHIVED`）→ 锁 → 找归档行 → 状态和完成日期和 `expected` 不同抛冲突 → 校验目标状态（`NEW_ITEM_STATUS_OPTIONS`）→ `readOpList_` 里已有同编号抛 INVALID →`insertAnchorRow_(model, DEVELOPING)` 后 `insertRowAfter` → `buildReopenRow_`（按 OP List 表头逐列取 Closed OP 同名字段原值，状态换成目标状态；日期列格式 M/d/yyyy，其他列 General，一次 `setNumberFormats` + `setValues`）→ OP No. 复制富文本 → `closed.sheet.getRange(row, 1, 1, closed.grid.width).deleteCells(SpreadsheetApp.Dimension.ROWS)` → 日志（「重新打开」Closed OP 第 N 行 → OP List / Developing；Status 旧 → 新；完成日期 旧 → 空）→ `sortDevelopment_(opts)`。
  - `ConstantsWrite.js` 的 `ACTIONS` 增加 `EDIT_ARCHIVED`、`REOPEN_ARCHIVED`；`ADMIN_ACTIONS` 由 `ACTIONS` 推出，所以只有管理员有。
- 写入：数据源 Closed OP（改字段：N 完成日期、J Tech Owner、M Comment；重新打开：删 A–R 单元格）和 OP List（重新打开：Developing 新行）。权限：`EDIT_ARCHIVED`、`REOPEN_ARCHIVED`（管理员）。日志：见上。冲突：字段旧值；重新打开比对状态和完成日期。透视表：数据源 A:M 整列，删一行的 A–R 单元格后照常统计；测试时核对合计先 +1（[TEST] 行归档）再回到 441。
- **验收截图**：`ux3-20-archived-admin.png`（管理员打开归档 [TEST] 行：三个字段可改、「重新打开」按钮）、`ux3-21-archived-saved.png`（改完成日期、Tech Owner、Comment 保存后）、`ux3-22-archived-conflict.png`（MCP 先改 Comment，再在信息栏保存 → 冲突提示）、`ux3-23-reopen-dialog.png`、`ux3-24-reopened.png`（时间轴上这条回到 4.开发中，实线）、`ux3-25-archived-tech-role.png`（技术角色看归档行的提示文字）。

### 第 6 项第 2 条：「全组」这类 Tech Owner（D25、R27）

- **后端**：
  - 新文件 `PeopleGroups.js`：`addGroupEntries_(lookup, people)`、`matchGroupName_(raw, lookup)`（返回 `{name, members}` 或 null）、`expandOwnerNames_(text, lookup)`（组名展开成组员、和人名一起去重）、`groupsPayload_(people)`（给前端：`[{name, members: [姓名]}]`，不含邮箱）。
  - `Schedule.js` `resolveLanes_`：每个名字先 `matchGroupName_`，命中就把组员逐个加成泳道（去重）；`buildDefaultPlan_` 不用改（按 `lanes.length` 平均）。排期明细的 `buildDetailPlan_` 只取第一个泳道，明细人员本来就不允许组名（`ScheduleWrite.js` 用 `matchPersonName_`），不改。
  - `SheetModel.js` `collectPersonIssues_`：Tech Owner 里命中组名的不记「无法识别的人名」；Project Owner 不认组名。
  - `WriteSupport.js` `normalizePersons_(text, lookup, allowGroups)`：第三个参数为 true 时组名原样保留（写组名的规范写法）；`parseNewValue_`（TEXT）、`normalizeNewItem_`（techOwner）、`ArchivedWrite.js` 传 true；`CalendarData.js` 两处不传（不接受组名）。
  - `BoardData.js` `buildBoardBase_` 增加 `groups: groupsPayload_(board.people)`。
- **前端**：
  - `js_dialogs.html` `renderPeopleList`：候选里加上组名（显示「全组（5 人）」，值是组名）。
  - `js_local_item.html` `refreshItemDerived`：拆 Tech Owner 时先按 `OB.data.groups` 展开组名再 `localLane`，信息栏保存时本地预览也是 5 条泳道。
- **初始数据**：在「人员与权限」页给 Chris Li、Jun、Luke、Nikki、Perry 的分组填「全组」并保存（第一次保存会写 H1「分组」）。这是本轮的正式配置，测试后**保留**，日志行也保留，报告里列出。
- 写入：配置页 H 列（经第 2 项的保存）。权限、日志、冲突：同第 2 项。
- **验收截图**：`ux3-26-group-config.png`（人员与权限页 5 人分组「全组」）、`ux3-27-group-load.png`（[TEST] 行 Tech Owner「全组」、人天 10：5 个人泳道各一段，每段 2 天，泳道头负载相应增加）、`ux3-28-group-691.png`（滚到 11/10–11/21：点 Chris Li 11/10 那周的负载小方块，明细里有 691 和它分到的天数；改前截一张 `ux3-28a-group-691-before.png` 对比「全组」原来单独成泳道、不计负载）。

### 第 6 项第 3 条：例会一键回顾（D27）

- **前端** `js_meeting.html` `renderMeetingHead`：所有角色都有按钮「例会回顾：过去 2 周 + 未来 3 周」（数字取 `OB.data.viewDefaults.meetingPast / meetingFuture`）。`startMeetingReview()` 在同一次点击里同步执行：`switchTab(TIMELINE)` → `TL.timeline.setWindow(settingsWindow(meetingPast, meetingFuture), {animation: false})` → `enterMaximize()`（原生全屏要求在点击里调用）。
- 写入、权限、日志、冲突：无。
- **验收截图**：`ux3-29-meeting-button.png`（例会页按钮）、`ux3-30-meeting-review.png`（今天 12/8 时点击：最大化，范围从 11/24 那周到 12/29 那周（到 1/2 周六），共 6 周）。

### 第 6 项第 4 条：B5（U11）

- **前端** `js_add_form.html`：`addFormProblem` 只查名称必填；新增 `addFormFunctionHint`：会放进 Developing（选了 Developing，或「自动」且填了 Priority）而 Function 为空时，在 Function 下方显示提示，不挡提交；Function、Priority、放入区变化时刷新提示。`ConstantsUiWrite.js` 的 `ADD_FUNCTION_NEEDED` 改为提示语气：「这条需求会放进 Developing，建议选择 Function（可以先不选）」。服务端 `normalizeNewItem_` 本来就不要求 Function，不改。
- 写入：OP List（现有 `apiAddItem`）。
- **验收截图**：`ux3-31-add-no-function.png`（填 Priority、不选 Function，提示出现，「添加」可点）、`ux3-32-add-no-function-saved.png`（提交成功，OP List 新行 B 列为空、在 Developing 的排序位置）。

### 第 7 项：上一轮遗留（能顺手做的）

| 编号 | 处理 | 文件 |
|---|---|---|
| UX3-1 | 走查报告第 1 节未达标第 2、4 项、第 3 节冷启动和原生全屏两行、第 11 节第 1 项改成「主人接受」「主人实测正常」，第 11 节只留真正没答复的 | `ux-test/ux-retest-report.md` |
| UX3-2 | TL-10 改引 `r3-impl/14`；WR-06 写明沿用 v16/27、28、权限代码 v17 未改；单击小卡片、业务角色、拖动冲突退回列进第 11 节。本轮第 5 节测试会补测业务角色和拖动，补测后在报告里引用 ux3 截图 | 同上 |
| UX3-3 | `updateEdges`：右边伸出时也扣 `EDGE_ARROW_PX` 再算 `barTextFit` | `js_timeline.html` |
| UX3-4 | `.updated`、`.updated-inline` 给最小宽度（按「正在更新…」的宽度），按钮不再横移 | `css_ux3.html` |
| UX3-5 | `barTextFit` 的可用宽度减去「保存中」标签宽度（`measuredWidth(node, '.saving-tag', 'sw')`，只在 `is-saving` 时）；报告第 8 节截图 13c 的描述更正 | `js_timeline.html`、报告 |
| UX3-6 | `onCardDropped`：确认后先改本地 `item.status`、`statusKind`，`LOCAL_SAVING[item.id] = true`，`renderKanban()` 让卡片按 Adhoc、Priority 落到正确位置、列头计数更新；`itemCard` 按 `LOCAL_SAVING` 加「保存中」；失败时改回并重画 | `js_kanban.html` |
| UX3-7 | 报告里截图 13 的描述改成只写看得到的「排期明细 ● 已改」 | 报告 |
| UX3-8 | `callServer` 冲突时先提示「此需求已被他人修改，正在读取最新数据…」，`refreshQuietly(true)` 完成后再提示「此需求已被他人修改，已刷新」 | `js_api.html`、`ConstantsUiUx3.js` |
| REG-N1 | `restoreItemLocally`：删掉这次保存时 `localLane` 临时加进 `OB.data.lanes` 的泳道（key 以 `lane:local:` 开头、保存前不存在的） | `js_local_item.html` |
| REG-N2 | 主人原始消息 5、6 已同意「先把正式数据添加到副本中」「把不用的都从副本中删除掉」，在报告里引用这两句，关闭此项 | 报告 |

这些改动不影响第 1–6 项；如果某一项在测试里引起回归，撤掉它并在报告里写明，不扩大范围。

---

## 4. 实施步骤（按依赖排序）

### code 步骤

- [ ] 0. 开工核对。用 `get_script_content`（或 `manage_script_content get`）逐字比对本轮要改的线上文件和本地 `src\`：WebApp、Config、Permissions、Schedule、SheetModel、WriteSupport、BoardData、Mail、ConstantsWrite、ConstantsUiAdmin、ConstantsUiWrite、CalendarData、index、js_api、js_timeline、js_admin_panels、js_admin_calendar、js_dialogs、js_drawer_save、js_local_item、js_add_form、js_meeting、js_kanban、js_card、css_main。有差异就停下用 warning 问主人以哪边为准。
      Files: 无改动。
      Verify: 比对结果写进 `workflow-ux3/impl-log.md`。

- [ ] 1. 常量。新建 `ConstantsUx3.js`（顶层只写字面量；引用其他文件常量的放函数里）：分组表头、组名前缀、显示范围参数名 / 默认值 / 上下限、人员表上限和邮箱格式、归档可写字段、提示文字、日志字段和原因。`ConstantsWrite.js` 的 `ACTIONS` 加 `EDIT_ARCHIVED`、`REOPEN_ARCHIVED`。新建 `ConstantsUiUx3.js`（`ux3UiConstants_()`：前端文字和上下限），`ConstantsUiAdmin.js` `boardUiConstantsWithAdmin_` 里加 `ui.UX3 = ux3UiConstants_()`；`ConstantsUiWrite.js` 改 `ADD_FUNCTION_NEEDED`。
      Files: `ConstantsUx3.js`（新）、`ConstantsUiUx3.js`（新）、`ConstantsWrite.js`、`ConstantsUiAdmin.js`、`ConstantsUiWrite.js`
      Verify: 第 6 节静态检查 1 通过。

- [ ] 2. 分组（后端）。`PeopleGroups.js`（新）；`Config.js` `readConfigPeople_` 读「分组」、`buildPersonLookup_` 加组名；`Schedule.js` `resolveLanes_`；`SheetModel.js` `collectPersonIssues_`；`WriteSupport.js` `normalizePersons_` 加 `allowGroups` 并改三个调用方。依赖第 1 项。
      Files: `PeopleGroups.js`、`Config.js`、`Schedule.js`、`SheetModel.js`、`WriteSupport.js`
      Verify: 静态检查；推送后在 /dev 运行 `debugBoardSummary()`，没有报错、条目数和推送前一样（配置页还没有分组列，行为不变）。

- [ ] 3. 设置数据和显示范围（后端）。`ViewSettings.js`（新）、`SettingsPanel.js`（新：`buildAdminSettings_`、`adminSettingsPayload_`、`sourceInfo_`）；`BoardData.js` `computeBoard_` 带出 `params`、`sourceInfo`，`buildBoardBase_` 加 `viewDefaults`、`groups`、`adminBase`，`personalizeBoard_` 处理 `adminSettings`；`Mail.js` `apiGetSettings` 返回合并后的内容。依赖第 1、2 项。
      Files: `ViewSettings.js`、`SettingsPanel.js`、`BoardData.js`、`Mail.js`
      Verify: 静态检查；/dev 上 `apiGetSettings()` 返回含 frequency、view（1/3/2/3）、people（25 人）、groups（空）、source；`apiGetBoardData({fresh:true})` 管理员有 `adminSettings`，在 frame 里用 `apiCheckAction` 之外没法切角色，留到测试步骤。

- [ ] 4. 人员与权限（后端）。`PeopleAdmin.js`（新）。依赖第 2、3 项。
      Files: `PeopleAdmin.js`
      Verify: 静态检查；/dev 上用 `google.script.run.apiSavePeople` 传一个把自己改成「技术」的 payload，返回 INVALID 且配置页不变（MCP 读 `配置!A1:H26` 和 setup.md 一致）。

- [ ] 5. 归档行修改和重新打开（后端）。`ArchivedWrite.js`（新）。依赖第 1、2 项。
      Files: `ArchivedWrite.js`
      Verify: 静态检查；/dev 上 `apiSaveArchived('999999', [], '')` 返回 INVALID 或 NOT_FOUND，不写任何东西。真正的写入在测试步骤用 [TEST] 行做。

- [ ] 6. 弹窗统一（前端）。`js_api.html` 加 `openFormModal` 等和 UX3-8；改 `openAddForm`、`openCalendarDialog`、`openDelayDialog`、`openLoadDetail` 用它；`js_admin_panels.html` 删掉旧的设置弹窗代码。
      Files: `js_api.html`、`js_add_form.html`、`js_admin_calendar.html`、`js_admin_panels.html`、`js_admin_load.html`
      Verify: 静态检查 2 输出 OK。

- [ ] 7. 设置弹窗和人员与权限页（前端）。`js_settings.html`（新）、`js_people_admin.html`（新）、`css_ux3.html`（新）；`index.html` 引入。依赖第 3、4、6 项。
      Files: `js_settings.html`、`js_people_admin.html`、`css_ux3.html`、`index.html`
      Verify: 静态检查；推送后 /dev 打开设置，4 页都能切换，console 无报错。

- [ ] 8. 默认范围和例会回顾（前端）。`js_timeline.html` `settingsWindow`、`ensureTimeline`、`navigate`，顺带 UX3-3、UX3-5；`js_state.html` 不再存取 `window`（R32 = a）；`js_meeting.html` 例会回顾按钮。依赖第 3 项。
      Files: `js_timeline.html`、`js_state.html`、`js_meeting.html`
      Verify: 静态检查；/dev 打开范围和现在一样（默认 1/3）；例会按钮能切到时间轴并最大化。

- [ ] 9. 每周分隔线、表头标记、帮助（前端）。`js_week_grid.html`、`js_header_mark.html`、`js_help.html`（新），`js_card.html` `closeTopLayer`，周卡片标注按 A1 改 `js_admin_load.html`（`weekRangeLabel`）。依赖第 6 项。
      Files: `js_week_grid.html`、`js_header_mark.html`、`js_help.html`、`js_card.html`、`js_admin_load.html`、`index.html`、`css_ux3.html`
      Verify: 静态检查；/dev 截图看分隔线；点表头弹菜单但先不点按钮（不写数据）。

- [ ] 10. 归档行信息栏（前端）。`js_archived.html`（新）；`index.html` 引入。依赖第 5、6 项。
      Files: `js_archived.html`、`index.html`
      Verify: 静态检查；/dev 打开一条已归档的灰色项，三个字段可改、有「重新打开」，不点保存。

- [ ] 11. 分组前端、B5、其余遗留。`js_dialogs.html` `renderPeopleList`；`js_local_item.html`（组名展开、REG-N1）；`js_add_form.html`（B5）；`js_kanban.html`（UX3-6）；`css_ux3.html`（UX3-4）。
      Files: 见上
      Verify: 静态检查全部通过；第 6 节行数检查没有超过 800 的文件。

- [ ] 12. 推送和 /dev 冒烟。把第 1–11 项改过和新建的文件全部推送（新文件同样 `merge: true`）；/dev 打开看板，四个标签页各看一次，`browser_console_messages` 没有报错；拖动一条 [TEST] 行（没有就先新建一条，见第 5 节 T0）确认没退化。结果写进 `impl-log.md`。
      Verify: /dev 页面正常，静态检查 3 条都通过。

### test 步骤

- [ ] 13. 建版本 19，更新「Ops Board 测试」部署到 19（`manage_script_version create` → `manage_deployment update`），`list_script_deployments` 确认「Ops Board 测试」= 19、「PD 看板 应用」= 1。
- [ ] 14. 按第 5 节在 /exec 上实测、截图并逐张查看，写测试报告 `workflow-ux3/test-report.md`。
- [ ] 15. 清理和核对（第 5.4 节），证据写进测试报告；同步设计文档和对照表（第 7 节）；改走查报告（第 7 项 UX3-1、2、5、7、REG-N2）。

---

## 5. 测试计划（/exec，主人的 Chrome，只用 [TEST] 行）

### 5.1 原则

- 所有新建需求的 Project Name 以 `[TEST] ux3` 开头，Project Owner = William，OP No. 填 `OP-99990001` 这类不存在的号，不放 Adhoc 区（避免生成 Adhoc 提醒）。
- 不改任何真实需求行的内容，不拖真实需求。不点「保存基线」。不手动发信，不改邮件设置的值（只打开看）。
- 测试里每个编号、每条日历、每个 [TEST] 人员、每条测试日志的行号都记进测试报告的「测试数据」表，清理时逐条核对。
- 工作日历的测试标记加了就删，不要跨过中国时间 07:00（`dailyJob` 会按日历算顺延）。
- 角色切换期间（William 改成技术或业务）没有管理员，`snapshotTick`、`dailyJob` 的 `requireAdmin_()` 会拒绝；切换窗口控制在 5 分钟内，切回后点「刷新」。

### 5.2 测试项（造数据 → 操作 → 证据 → 清理）

| # | 测什么 | 造数据 | 操作和证据 | 清理 |
|---|---|---|---|---|
| T0 | 准备 | 看板「新增需求」建 A=`[TEST] ux3 归档`（Developing、Priority 1、Tech Owner Jun、人天 2、计划开始和预计发布在本周、OP-99990001）、B=`[TEST] ux3 全组`（Developing、Priority 1、Tech Owner 留空、人天 10、计划开始 12/9、预计发布 12/12）、C=`[TEST] ux3 拖动`（Developing、Priority 1、Tech Owner Luke、人天 2、本周） | 记下三个编号和计数器 | 5.4 |
| T1 | 第 1 项 | 无 | 设置弹窗计时 5 次；连点 5 次只出 1 个；日历、修改延期（在 A 的信息栏）、新增需求、负载明细各连点 5 次。截图 ux3-01…03 | 关掉弹窗即可 |
| T2 | 第 2 项 | 新增人员「TestUx3 / [TEST] Ux3 / test.ux3@yamibuy.com / 业务 / N / 5」 | 保存后 MCP 读 `配置!A1:H27`；改成技术、计入产能 Y、天数 4 再保存；把自己改成技术 → 红字、服务端拒绝；删除自己 → 拒绝；`x@gmail.com` → 拒绝；邮箱前缀和 Jun 重复 → 拒绝；冲突：打开页面后 MCP 改 TestUx3 的全名，再在页面上保存 → 冲突提示并换成最新内容；数据源页。截图 ux3-04…08；日志行号 | 在页面上删除 TestUx3 并保存；MCP 读 `配置!A1:H27`，A–G 和 setup.md 25 人完全一致 |
| T3 | 第 6.2 项 | 人员与权限页给 5 名开发填「全组」并保存（正式配置，保留） | 先截 ux3-28a（改前 691 那两周的负载明细）；保存后点「刷新」；B 的 Tech Owner 在信息栏改成「全组」保存 → 5 条泳道各 2 天；`debugLoad()` 核对本周 5 人各 +2 天（周二–周五 4 个工作日内，按日历）；滚到 11/10 周点 Chris Li 负载小方块看 691。截图 ux3-26…28 | 保留分组；B 随 5.4 删除 |
| T4 | 第 3 项 | 无 | 默认 5 周、显示全部日期、8 周各截一张 ux3-09…11；A1：周卡片标题是「12/8–12/12（周二–周六）」，负载小方块悬停和负载明细写同样的范围；显示全部日期时周日、周一表头有「→」标记，悬停文字是「周日、周一的加班 / 调休计入下一周」；帮助里有同一句 | 取消「显示全部日期」 |
| T5 | 第 4 项 | 下周三（12/16）标「放假」，备注 `[TEST] ux3`；12/13（周日，先勾显示全部日期）标 Luke「加班」，备注 `[TEST] ux3` | 计时：点按钮到表头出现「假」；MCP 读工作日历页；负载可用天数变化；菜单里「删除」两条；帮助弹层。截图 ux3-12…15 | 在菜单里删除；MCP 读工作日历页只剩 2027-01-01 一行 |
| T6 | 第 5 项 | 无 | 设置改成 2/4 → 先在旧标签页缩放到 8 周，再新开标签页，范围仍是 2/4；滚走后点「今天」回来；手动缩放并右移 → 点「刷新」、等每分钟版本检查换数据、切到状态看板再切回，范围都不变（ux3-18b）；localStorage `opsBoard.view.v1` 里没有 `window`；改回 1/3。截图 ux3-16…19；MCP 读参数块新增 4 行 | 值改回 1、3、2、3（参数行保留，属于本轮正式配置）；测试期间这几次改值的日志行删掉 |
| T7 | 第 6.1 项 | A 在信息栏把状态改成 6.已完成 → 归档到 Closed OP 第 485 行 | 归档后读透视表合计 = 442（+1）；管理员改 A 的完成日期（昨天）、Tech Owner（Luke）、Comment（`[TEST] ux3 comment`）→ MCP 读 Closed OP 第 485 行；冲突：MCP 改 M485 后再保存 → 冲突；重新打开选 4.开发中 → OP List Developing 出现 A（Priority 1 的位置）、Closed OP 最后一行回到 484、透视表合计回到 441；日志行。截图 ux3-20…25（25 在 T9 里拍） | A 随 5.4 删除 |
| T8 | 第 6.3、6.4 项 | 新增 D=`[TEST] ux3 无Function`（Priority 1、不选 Function） | 例会回顾按钮；D 提示出现但能提交，OP List B 列为空。截图 ux3-29…32 | D 随 5.4 删除 |
| T9 | 回归和角色 | 用 C | 拖动 C 右移一天：松手 ≤ 0.1 秒停在新位置、「排期已保存 撤销」、点撤销回原位；信息栏改 C 的确认截止并保存；最大化进出；MCP 把配置页第 2 行 William 的角色改成「技术」→ 刷新：没有设置、日历按钮，点表头不弹菜单，归档行显示提示（ux3-25），能拖 C；`google.script.run` 直接调 `apiSavePeople`、`apiSaveViewSettings`、`apiSaveArchived`、`apiReopenArchived`、`apiSaveCalendar` 都返回无权限；改成「业务」→ 刷新：不能拖，只能改自己需求（C 的 Project Owner = William）的确认截止，新增按钮不在；MCP 改回「管理员」→ 刷新。截图 ux3-33-drag、34-drawer-save、35-maximize、36-role-tech、37-role-biz | MCP 读 `配置!A2:G2` = 「William / William He / william.he@yamibuy.com / 管理员 / N / 5 / PM，…」 |

### 5.3 三种角色怎么测

- 管理员：William 本人（配置页现状）。T1–T8 都用管理员。
- 技术、业务：T9 里用 MCP（google-sheets `update_cells`）临时改配置页 D2，点「刷新」让读路径（R25）也换成新角色；写接口本来就现读配置页。每次改完立即在页面上验证，再改下一个。最后改回「管理员」并读回核对。Sheets API 写入不触发 `onSourceEdit`，不会产生日志。

### 5.4 清理和核对（按 setup.md 基线）

1. 删除 [TEST] 需求行：MCP 找出 OP List 和 Closed OP 里 Project Name 以 `[TEST] ux3` 开头的行，按行号从大到小删整行（Closed OP 第 485 行以后才可能有，都在透视表输出范围以外）。
2. 排期明细：删掉 T0–T9 编号的行；读回剩 2 行（801 Jun 11/26–12/9 10 天、843 Luke 11/25–12/1 5 天）。
3. 工作日历：读回只剩 2027-01-01 待定一行。
4. 提醒：读回 0 行（有测试编号的就删）。
5. 延期标注：读回 0 行。例会基线：读回 0 行（本轮不应该动）。
6. 变更日志：第 138 行之后的行逐条分类：测试产生的删掉（测试编号、`[TEST]`、TestUx3、显示范围测试改值、日历 `[TEST] ux3`）；保留「全组」分组设置的那几行和第一次保存时追加参数行（如果有日志）以及测试期间主人自己的操作，在报告里列出保留的行。
7. 配置页：人员表 A–G 第 2–26 行和 setup.md 表格逐格一致，第 27 行起 A–H 为空；H 列只有 H1「分组」和 5 名开发的「全组」；参数块原 7 个参数值不变（编号计数器按 D21 只增不减，记下新值，不改回）；新增的 4 个显示范围参数值为 1、3、2、3。
8. 数据源：OP List 需求 92 条（Developing 56、Waiting Pool 28、新增区 8、Adhoc 0），最后一行仍是第 99 行「855 P65 规范项目支持」；Closed OP 数据行 483（第 2–484 行，最后一行「843 3PL GSS 客户 001 仓开放 Amazon Shipping 物流」）；两个透视表 Grand Total 都是 441，逐项和 setup.md 一致。主人如果在测试期间自己改过数据，按变更日志说明差异来源。
9. 快照：`debugSnapshotState(true)` 后等 `snapshotTick` 重建，/exec 四个视图里没有 `[TEST]`。
10. 关掉 Playwright 打开的标签页（最后一个标签页导航到 about:blank，不关窗口）。

---

## 6. 文件长度、函数长度和静态检查

- 静态检查命令（沿用 `workflow/plan.md` 第 3 节，每次推送前都跑）：
  1. `Get-ChildItem d:\code\kiroWP\docs\active\ops-op-board\src\*.js | ForEach-Object { node --check $_.FullName; if ($LASTEXITCODE) { "FAIL $($_.Name)" } }`，没有 FAIL。
  2. `node -e "const fs=require('fs'),p=require('path');const d=process.argv[1];let bad=0;for(const f of fs.readdirSync(d).filter(n=>n.endsWith('.html'))){const s=fs.readFileSync(p.join(d,f),'utf8');for(const m of s.matchAll(/<script>([\s\S]*?)<\/script>/g)){try{new Function(m[1])}catch(e){bad++;console.log(f+': '+e.message)}}}console.log(bad?'FAIL':'OK');process.exitCode=bad?1:0" d:\code\kiroWP\docs\active\ops-op-board\src`，输出 OK。新片段里的 `<script>` 不带属性。
  3. `Get-ChildItem d:\code\kiroWP\docs\active\ops-op-board\src\* | ForEach-Object { "{0} {1}" -f (Get-Content $_.FullName -Encoding UTF8).Count, $_.Name }`，都不超过 800。
- 现有文件里离 800 最近的：`js_timeline.html` 687 行、`Constants.js` 548、`SheetModel.js` 468、`BoardData.js` 453、`js_schedule_edit.html` 437。处理方式：
  - `js_timeline.html` 只改 `defaultWindow`→`settingsWindow`、`ensureTimeline`、`navigate`、`updateEdges` 几行，预计 ≤ 700；分隔线、表头标记、帮助全部放新文件。
  - `Constants.js` 不加东西，新常量进 `ConstantsUx3.js`、`ConstantsUiUx3.js`。
  - `BoardData.js` 只加约 20 行（预计 ≤ 480），设置内容的组装放 `SettingsPanel.js`。
  - `SheetModel.js` 只在 `collectPersonIssues_` 加 3–5 行。
  - `js_admin_panels.html` 删掉设置弹窗后约 290 行。
- 新文件预计：`PeopleAdmin.js` 约 300、`ArchivedWrite.js` 约 260、`ViewSettings.js` 约 130、`SettingsPanel.js` 约 90、`PeopleGroups.js` 约 100、`ConstantsUx3.js` 约 150、`ConstantsUiUx3.js` 约 120、`js_settings.html` 约 330、`js_people_admin.html` 约 420、`js_week_grid.html` 约 130、`js_header_mark.html` 约 300、`js_help.html` 约 80、`js_archived.html` 约 280、`css_ux3.html` 约 120。任何一个超过 700 就再拆。
- 会超过 120 行的函数和拆法：
  - `apiSavePeople`：拆成 `readPeopleTable_`、`peopleVersion_`、`normalizePeopleRows_`、`validatePeopleInvariants_`、`diffPeople_`、`writePeopleTable_`、`peopleLogEntries_`，入口只做权限、锁和串联。
  - `apiReopenArchived`：`findArchivedRow_`、`checkReopenExpected_`、`buildReopenRow_`、`insertReopenedRow_`、`removeClosedRowCells_`、`reopenLogEntries_`。
  - 设置弹窗：`openSettingsDialog`（外壳和页签）+ 每页一个 `renderMailTab`、`renderViewTab`、`renderPeopleTab`、`renderSourceTab` + `applyFreshSettings`。
  - 人员表编辑：`renderPeopleTable`、`peopleRowNode`、`collectPeopleRows`、`checkPeopleRows`（前端版 R28）、`submitPeople`、`onPeopleConflict`。
  - 表头菜单：`openCalendarPop`、`calendarPopBody`、`quickMark`、`applyCalendarLocally`、`refreshCalendarDecor`。
  - 其余新函数都不超过 60 行。

---

## 7. 设计文档和对照表需要同步的位置（test 步骤第 15 项做）

- 设计文档 `2026-11-30-ops-op-board-design.md`：
  - §2 决策表：末尾加 D24–D27 四行。
  - §3.1 表格「6.已完成」一行：补「管理员可修改完成日期、Tech Owner、Comment，可重新打开（D24）」。
  - §5.2 配置页一行：人员列加「分组」；参数加「默认显示过去 / 未来周数、例会回顾过去 / 未来周数」。
  - §6.1 默认规则：补「Tech Owner 是组名时展开成组员（D25）」。
  - §7「入口」：补「单击日期表头弹出标记菜单，表头显示状态字（U10）」。
  - §8.1「时间范围与导航」：默认显示改为按设置（D27）；「记住每个人上次的视图」一句去掉「范围」，改成「打开和『今天』按设置，本次打开期间保留手动范围（R32）」；补「表头和格线按周一到周日分隔、统计仍按周二到周六，周卡片写明『周二–周六』（U9）」。
  - §8.4 例会视图：补「例会回顾」按钮。
  - §8.5 新增工作：补「Function 不必填；进 Developing 未选时只提示（U11）」。
  - §9 权限表：加三行「人员与权限、显示范围（配置）」「修改归档需求」「重新打开」，都是只有管理员。
  - §10 表格自动化：加「重新打开」一行（R30）。
- 对照表 `verification/decision-traceability.md`：新增「## 9. 第三轮体验改进（2026-12-08）」，表格列沿用第 8 节（# | 决定 | 代码位置 | 证据），逐行写 D24–D27、U8–U11、R27–R32，证据指向 `workflow-ux3/test-report.md` 的测试项和截图。`verification/d1-d23-verification.md` 对照表 D9、D13、D21 三行各补一句本轮的验证（权限矩阵新增动作、表头标记、重新打开保留编号）。
- `workflow-ux/decisions.md` 不改；本轮决策以本文件第 2 节和对照表第 9 节为准。

---

## Digest

以下都是本步骤实际读过的代码和数据。

### 后端

- `WebApp.js`：`doGet` 用 `readSnapshot_()` + `resolveVisitorFromPeople_(snapshot.peopleFull)`，`buildBootJson_` 写进 `ui: boardUiConstantsWithAdmin_()`；`runApi_(name, work, resolver)` 统一外壳；`toApiError_` 只认 `ERROR_CODES`、`MODEL_ERROR_CODES`、`WRITE_ERROR_CODES` 里的码（新错误一律用 INVALID / CONFLICT / FORBIDDEN / NOT_FOUND / DUPLICATE_NUMBER）。
- `Config.js`：`readConfigPeople_(aux)` 按表头（`CONFIG_HEADERS`）读，跳过没有邮箱的行；`readConfigParams_` 读「参数名」列和右边一列；`writeConfigParam_` 找不到参数名直接报错（所以 R31 要新写 `writeOrAppendConfigParam_`）；`buildPersonLookup_` 键 = 姓名、全名、邮箱前缀、全名第一个词、邮箱前缀点前部分，全部小写；`matchPersonName_` 同名多人取技术并标 `sameNameDefault`；`CONFIG_VALUES_CACHE_` 写参数后清空。
- 配置页实际布局（`get_sheet_data 配置!A1:M12`）：A–G = 姓名、全名、邮箱、角色、计入产能、默认每周天数、备注；**H 列空**；I = 参数名、J = 值（7 个参数在第 2–8 行，编号计数器 856）。
- `Permissions.js`：`publicVisitor_` 的 `actions` = `ROLE_ACTIONS[role]`，前端 `can()` 按它显示按钮；`requireAction_`、`canActOnItem_`、`requireAdminVisitor_`。
- `ConstantsWrite.js`：`ACTIONS` 冻结对象；`ADMIN_ACTIONS` = 全部 ACTIONS（所以新动作自动只给管理员）；`WRITABLE_FIELDS` 只有 OP List 的 5 个字段；`NEW_ITEM_STATUS_OPTIONS` = 1–5；`WRITE_LIMITS.TEXT_LENGTH` = 500。
- `WriteSupport.js`：`normalizePersons_(text, lookup)` 认不出就抛 `PERSON_UNKNOWN`；`parseNewValue_` TEXT 走它；`writeCell_(model, row, key, value, isDate)` 只依赖 `model.sheet`、`model.grid.fieldIndex`、`model.timeZone`；`insertAnchorRow_`；`conflictError_(record)` 带 `latest`；`normalizeNewItem_` 不要求 Function。
- `WriteApi.js`：`apiUpdateField` / `apiUpdateFields` / `apiAddItem` 的写法（权限 → 锁 → 定位 → 检查 → 写 → 日志 → `sortDevelopment_`），重新打开照这个顺序。
- `DrawerWrite.js` `apiSaveDrawer`：信息栏保存只处理 OP List（`findRowByNumber_`），归档行要走新的 `apiSaveArchived`。
- `Archive.js` `archiveRow_` / `writeClosedRow_`：按 Closed OP 表头逐列取 OP List 同名字段，日期设 `M/d/yyyy`，OP No. 复制富文本；`buildReopenRow_` 反过来做。
- `SheetModel.js`：`readClosedArchived_(source)` 只读完成日期有值的那一段，记录的 `rowNumber` 已加 `rowOffset`；`readClosedOp_` 读整页（`lastDataRow` 按 A–R）；`findRowByNumber_` 只查 OP List；`collectPersonIssues_` 对 Owner 和 Tech Owner 都查人名。
- Closed OP 表头（`get_sheet_data Closed OP!A1:R1`）：# … Comment（M）、完成日期（N）、确认截止时间（O）、计划开始（P）、更新发布时间（Q）、10/13 Exp（R）。691 在第 470 行：Tech Owner「全组」、人天 125、计划开始 10/16、预计发布 11/19、完成日期 11/19。`find_in_spreadsheet` 搜「全组」只命中 J470 一格（OP List 没有）。
- `Schedule.js`：`resolveLanes_(text, lookup)` 是所有泳道识别的入口（`buildItem_`、`buildDetailPlan_` 调用）；`buildDefaultPlan_` 每人天数 = 人天 ÷ `lanes.length`。
- `Load.js`：只累计 `lane:person:<邮箱>` 泳道（`laneEmail_`），原样人名泳道（例如现在的「全组」）不计负载；负载周范围 = 本周期前 4 周到后 8 周（`LOAD_PAST_WEEKS`、`LOAD_FUTURE_WEEKS`）。
- `BoardData.js`：`computeBoard_` 已读 `params`（没带出来）；`buildBoardBase_` 返回 people、peopleFull、viewDefaults（待加）等；`personalizeBoard_` 删 `peopleFull`；`matchClosedRules_` 最近归档 = 完成日期 ≥ 本周期开始 − 2 周（`CLOSED_RECENT_PAST_WEEKS = 2`），所以 691（11/19）现在不显示条块，只能从负载明细看。
- `CalendarData.js`：`apiSaveCalendar` 返回 `result.calendar`（最新的看板日历数据），表头标记直接用它换本地数据；`normalizeCalendarAdd_`、`removeCalendarRows_` 用 `normalizePersons_`。
- `Mail.js`：`apiGetSettings` → `settingsPayload_(aux)`；`apiSaveSettings` 只写变了的参数并记日志。
- `Guard.js`：`withScriptLock_` 释放前 `flush` + `markSnapshotDirty_`；`requireAdmin_` 按配置页角色判断，角色测试期间定时任务会被拒绝。
- `ChangeLog.js`：`appendChangeLog_(aux, entries)` 按表头写、整块文本格式；`logEntry_(opts, number, field, old, new, reason)`。
- `ScheduleWrite.js`：`scheduleVersion_` 用 MD5 + `DIGEST_BYTE_RANGE` 转十六进制，`peopleVersion_` 照抄这个写法。

### 前端

- `index.html` 引入顺序：js_api → js_state → js_write → js_schedule_edit → js_dialogs → js_drawer_save → js_local_item → js_add_form → js_timeline_items → js_timeline → js_card → js_kanban → js_risk → js_admin_calendar → js_admin_viewfix → js_admin_load → js_admin_panels → js_maximize → js_meeting → js_quiet → js_main。新文件插入位置：`js_week_grid`、`js_header_mark` 放在 js_admin_load 之后；`js_archived`、`js_settings`、`js_people_admin` 放在 js_admin_panels 之后；`js_help` 放在 js_maximize 之后；`css_ux3` 放在 css_admin 之后。片段之间靠「重新赋值同名函数」扩展（例如 `js_admin_panels` 里 `renderHeaderActions = function () {…}`）。
- `js_admin_panels.html`：页头「日历」「设置」按钮在重新赋值的 `renderHeaderActions` 里；`openSettingsDialog` 先清空弹层、等 `apiGetSettings` 返回才追加和显示（重复弹窗的根因）；`openDelayDialog`、`renderDrawer` / `patchDrawer` 的延期区。
- `js_api.html`：`callServer` 冲突时 `showToast(OB.T.CONFLICT)` 并 `refreshQuietly(true)`；`confirmModal` 用 `#modal`；弹层 `#form-modal`（`index.html`），CSS `.modal-mask` 是 `position: fixed; inset: 0; z-index: 60`。
- `js_card.html`：`dialogOpen()` 看 `#modal`、`#form-modal`；`closeTopLayer()` 关小卡片、信息栏；Esc 处理。
- `js_timeline.html`：`ensureTimeline` 初始窗口 `VS.window ? … : defaultWindow(DEFAULT_TOTAL_WEEKS)`；`defaultWindow(weeks)`；`navigate(TODAY)` 保持当前周数；`onTimelineChanged` → `updateEdges`、`positionWeekBand`（`util.toScreen` 的用法）、`fitTimelineHeight`；`updateEdges` 只在左边伸出时扣 `EDGE_ARROW_PX`（UX3-3）；`barTextFit(avail, pillWidth, opWidth)`；`onTimelineClick` 对没有条目的点击只 `closeItemCard()`（表头点击现在没有用途）；`renderToolbar` 里 `info-icon` 只有 title。
- `js_admin_calendar.html`：`CAL`（off、extra、pending）、`rebuildCalendarState`、`hiddenDatesFor`（重新赋值，`CAL.extra` 的周日周一不隐藏）、`minorLabel`（重新赋值，放假 `cal-off`、上班 `cal-extra`、待定「?」）、`calendarBackgroundItems`（`bg:off:`、`bg:extra:`）、`bindCalendarMenu`（右键表头）、`openCalendarDialog(startIso)`。
- `js_admin_viewfix.html`：重新赋值 `onTimelineChanged`（`pinPointLabels` 后再 `updateEdges`）和 `renderLegend`。
- `js_admin_load.html`：`renderTeamStrip` 标题「周二 12/8」、`loadChip` 只写「12/8」、`openLoadDetail` 写「周二 12/8–12/12」、`visibleLoadWeeks`、`teamStripCollapsed`。
- `js_dialogs.html`：`drawerFields` 里 `editable = !item.closed && !!item.number`，归档行全部不可改 → `WT.READ_ONLY`；`drawerFieldValue`、`fieldRow`、`fieldDirty`、`renderPeopleList`（datalist `people-list`）、`drawerFoot`。
- `js_drawer_save.html`：`saveDrawer` → `apiSaveDrawer`；`applyFieldToItem` 的 key 映射；`patchDrawer` / `patchDrawerField` 的冲突处理。
- `js_local_item.html`：`refreshItemDerived` 用 `splitNames` + `localLane`；`localLane` 找不到泳道时临时 `OB.data.lanes.push`（REG-N1）；`restoreItemLocally`。
- `js_add_form.html`：`addFormProblem` 第 150 行起，`toDeveloping && !form.func` 返回 `ADD_FUNCTION_NEEDED`（B5）。
- `js_maximize.html`：`enterMaximize` 必须在点击里同步调用；`switchTab` 切走时 `exitMaximize`。
- `js_meeting.html`：`renderMeetingHead` 只有管理员的「保存基线」按钮，例会回顾按钮加在这里。
- `js_kanban.html`：`onCardDropped` 确认后只给卡片加「保存中」，不重排（UX3-6）。
- `js_state.html`：`VS.window` 存 localStorage；`weekStartOf` 按 R10。

### 验证情况

- 本步骤没有改代码、没有推送、没有写表格。读过的表格：测试副本 Closed OP 表头和第 470 行、全表搜索「全组」；辅助表格配置页 A1:M12。
- 项目没有单元测试框架，工作区规则也不许新建测试目录；验证靠第 6 节的三条静态检查、/dev 和 /exec 上的实测、MCP 读表和截图。现有代码当前能通过这三条检查（上一轮 v17/v18 推送前都跑过，本步骤未重跑）。
