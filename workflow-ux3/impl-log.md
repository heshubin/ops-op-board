# 第三轮体验改进（ux3）实现记录

- 作者：William.He（实现：Kiro）
- 依据：本目录 `plan.md`（第 1.3 节主人答复、第 2 节 D24–D27 / U8–U11 / R27–R32、第 3 节第 1–7 项）、`setup.md`（备份和数据基线）
- `d:\code\kiroWP` 不是 git 仓库，没有提交；改动记录以本文件为准。

## 第 1 轮（2026-12-09 11:25–12:50，中国时间）

本轮开始时 `workflow-ux3/review.json` 不存在，按 `plan.md` 实现。

### 部署

| 版本 | 内容 | 部署 |
|---|---|---|
| 19 | 第 1–7 项全部改动（36 个文件） | 「Ops Board 测试」先更新到 19 |
| 20 | 自测修正①：日期表头重画后恢复 span 的 class / title | 更新到 20 |
| 21 | 自测修正②：表头标签换算日期时右移 1 px，隐藏段接缝上的周二不再被写成周日 | **「Ops Board 测试」= 21**（12:45） |

- `list_script_deployments` 最后一次结果：「Ops Board 测试」`AKfycbxedk4D…` = 21；「PD 看板 应用」`AKfycbwjhSbC…` = 1，没有动；HEAD 部署照旧。
- 推送方式：MCP `manage_script_content`（`action: update`、`merge: true`），每次把本地文件全文贴进去。本机没有 clasp，也没有 `.clasprc`。推送后项目文件 76 个，和本地 `src\` 76 个文件一致。

### 第 0 步：开工核对

- 计划要求逐字比对 25 个线上文件和本地 `src\`。实际只逐字比对了 `js_api`（线上和本地完全一致），其余 24 个文件没有逐字比对就用 `merge: true` 推送了本地全文。
- **更正（第 2 轮，审查 N1）**：原来这里写「项目修改时间 2026-12-08T09:49Z 和 v18 部署时间吻合」，这句不成立。v18 建于 2026-12-03T00:10Z；HEAD 在 2026-12-08 中国时间 14:18（setup 时看到的 Modified 06:18Z）和 17:49（09:49Z）被改过，没有建版本。这两次改动的内容没有核对，如果是在 Apps Script 编辑器里改的，已被 v19 的推送覆盖，v19–v21 都不包含。是否有这类改动、17:50 的 801 排期明细修改是谁做的，第 2 轮已用 warning 问主人（见第 2 轮记录）。
- `src-v18-backup\` 没有改。

### 改动清单

新文件（14 个）：

| 文件 | 内容 |
|---|---|
| `ConstantsUx3.js` | 第三轮后端常量：显示范围参数名和默认值（R31）、人员表限制、邮箱域名、分组前缀 `group:`、归档字段键、重新打开默认状态、配置冲突的 `scope` |
| `PeopleGroups.js` | 分组：`splitGroupNames_`、`collectGroups_`、`addGroupEntries_`、`matchGroupName_`、`groupsPayload_`（D25、R27） |
| `ViewSettings.js` | `readViewSettings_`、`normalizeViewSettings_`、`apiSaveViewSettings`、`writeOrAppendConfigParam_`（D27、R31） |
| `PeopleAdmin.js` | `apiSavePeople` 和人员表读写、校验、差异日志、版本号冲突（D26、R28） |
| `SettingsPanel.js` | `adminSettingsPayload_`、`sourceInfo_`、`buildUx3Base_`、`apiGetSettings`（从 Mail.js 移过来，旧字段保留） |
| `ArchivedWrite.js` | `apiSaveArchived`、`apiReopenArchived`（D24、R29、R30；重新打开只删 Closed OP 这一行 A–R 的单元格） |
| `ConstantsUiUx3.js` | 第三轮前端常量和文字（`ui.UX3`） |
| `css_ux3.html` | 周线、底色、表头标记、帮助、人员表、归档区样式；`.updated` 最小宽度（UX3-4） |
| `js_week_grid.html` | 每周分隔线、底色（U9）；`restoreAxisLabelMarkup`（见「自测中发现并修正的问题」）；`weekNextMarker`；定义 `UX`、`UXT` |
| `js_header_mark.html` | 单击表头标记菜单、表头状态字、本地先画后写（U10） |
| `js_help.html` | 「ⓘ」改成可点开的帮助 |
| `js_archived.html` | 归档需求的信息栏：三个字段、「重新打开」对话框 |
| `js_people_admin.html` | 「人员与权限」「数据源」页 |
| `js_settings.html` | 设置弹窗：先显示缓存，后台刷新，用 token 判断还是不是同一个弹窗（U8） |

修改的文件（22 个）：

| 文件 | 改了什么 |
|---|---|
| `BoardData.js` | 看板数据加 `viewDefaults`、`groups`；管理员才带 `adminSettings` |
| `Config.js` | `readConfigPeople_` 读 H 列「分组」；`buildPersonLookup_` 用 `group:` 前缀把组名放进同一个索引 |
| `ConstantsWrite.js` | `ACTIONS` 加 `EDIT_ARCHIVED`、`REOPEN_ARCHIVED`（只有管理员） |
| `ConstantsUiAdmin.js` | `ui.UX3`；`CAL_RIGHT_CLICK` 文字 |
| `ConstantsUiWrite.js` | `ADD_FUNCTION_NEEDED` 改成提示语气（U11） |
| `Mail.js` | 去掉 `apiGetSettings`（移到 SettingsPanel.js） |
| `Schedule.js` | Tech Owner 组名展开成组员泳道，人天平均分 |
| `SheetModel.js` | 数据问题里 Tech Owner 写组名不再算「无法识别的人名」（R27） |
| `WriteSupport.js` | `normalizePersons_(text, lookup, allowGroups)`：只有 Tech Owner 接受组名（`parseNewValue_`、`normalizeNewItem_`、ArchivedWrite 传 true），日历和排期明细不传 |
| `index.html` | 引入新片段（顺序按 plan Digest） |
| `js_api.html` | `openFormModal`、`closeFormModal`、`formModalOpen`；冲突先提示「正在读取最新数据…」，刷新完再提示「已刷新」（UX3-8）；`scope = config` 的冲突不提示「此需求已被他人修改」 |
| `js_add_form.html` | 只查名称必填；Function 旁提示（U11、B5） |
| `js_admin_calendar.html` | 日历对话框走 `openFormModal` |
| `js_admin_load.html` | `weekRangeLabel`：周卡片、负载小方块、负载明细写「12/8–12/12（周二–周六）」（A1）；负载明细走 `openFormModal` |
| `js_admin_panels.html` | 删掉旧的 `openSettingsDialog`、`submitSettings`；修改延期走 `openFormModal` |
| `js_card.html` | Esc 先关表头菜单和帮助 |
| `js_dialogs.html` | 人名候选加分组「全组（5 人）」 |
| `js_kanban.html` | 拖卡片后先在本地改状态、重画、标「保存中」，失败改回（UX3-6） |
| `js_local_item.html` | 本地预览展开组名 `expandGroupNames`；保存失败时删掉临时本地泳道（REG-N1） |
| `js_meeting.html` | 「例会回顾：过去 2 周 + 未来 3 周」按钮 |
| `js_state.html` | 时间范围不再读写 localStorage（R32） |
| `js_timeline.html` | `settingsWindow`、`viewDefaultWindow`，打开和「今天」按设置（D27、R32）；右边伸出也扣箭头宽度（UX3-3）；可用宽度减去「保存中」标签（UX3-5） |

### 自测中发现并修正的问题

1. **日期表头的 class、title 被 vis 去掉**（v19 → v20）：vis-timeline 7.7.3 写日期表头时用默认的 xss 过滤，`<span class=… title=…>` 只剩 `<span>`。结果是「→」没有悬停提示（A1 要求的「周日、周一的加班 / 调休计入下一周」），表头日历标记（`cal-tag`、窄刻度下的 `cal-dot`）没有样式，窄刻度下的圆点变成空 span 看不见。之前几轮的 `cal-off`、`cal-extra`、`cal-q` 也一样受影响。试过 `setOptions({xss: {filterOptions: …}})`，表头不受这个选项控制。修正：`js_week_grid.html` 的 `onTimelineChanged` 在每次重画后调 `restoreAxisLabelMarkup()`，按标签的 `translate(Xpx)` 用 `body.util.toTime` 算出日期，再用我们自己的 `minorLabel` 写 `innerHTML`（备注都已 `esc` 转义）；只处理 day、weekday 刻度。
2. **隐藏段接缝上的标签被算成周日**（v20 → v21）：周二的标签正好在「周日 0 点到周二 0 点」隐藏段的接缝上，`toTime(x)` 返回隐藏段开头（周日），v20 把 12/8 的标签写成了「日 6」。改成 `toTime(x + 1px)` 再取整到当天（常量 `AXIS_PROBE_PX`），去掉了 v20 加的 `HALF_DAY_DIVISOR`。在默认 5 周、显示全部日期、2 周、季度四种范围下核对：每个标签换算出的日期没有落在隐藏日上，上下两条时间轴各一份、没有其他重复。

### 运行的检查和结果

| 检查 | 命令 | 结果 |
|---|---|---|
| 语法 | 对每个 `.js` 跑 `node --check`；对每个 `.html` 的 `<script>` 块跑 `new Function` | 最后一次（12:50）：0 失败，27 个 script 块 |
| 文件长度 | 统计 `src\` 每个文件行数 | 最长 `js_timeline.html` 753 行（< 800） |
| 函数长度 | 统计新改函数行数 | 最长 `uiViewSettings_` 62 行（< 120）；新加的 `restoreAxisLabelMarkup` 17 行 |
| 重复的顶层声明 | 收集 `.js` 顶层 `function` / `const` / `let`，和 `.html` script 块里两格缩进的顶层声明，查同名 | NO DUP（最后一次在 v21 改动之后） |
| 中文文件写入 | — | 只用 fs_write / str_replace，没有用 PowerShell 写文件 |

### /exec 冒烟自测（v19，修正后在 v21 复测；管理员 William，Playwright 连主人的 Chrome）

没有新建 [TEST] 行，没有保存任何设置、日历、人员或需求，表格没有写入，所以不需要清理。测完关闭了 /exec 标签页，现在只剩 about:blank。

| 项 | 结果 |
|---|---|
| 4 个标签页 | 时间轴、状态看板（9 列）、风险清单、例会都能切换；`pageerror` 0 条、console error 0 条（只有 iframe sandbox 那条固有警告） |
| 设置弹窗立即打开 | 单次点击到弹窗出现 1–2 ms（5 次）；先显示缓存和「正在读取最新设置…」，约 2.8 秒后变成「设置读取于 12:46」；4 个页签：汇总邮件、显示范围、人员与权限、数据源 |
| 连点 5 次 | 设置、日历、新增需求各连点 5 次，`#form-modal` 里都只有 1 个弹窗；关闭后为 0 |
| 每周分隔线 | 默认 5 周：5 条周线、6 块底色 |
| 周范围标注（A1） | 周卡片「11/17–11/21（周二–周六）」…「12/8–12/12（周二–周六）」；负载小方块悬停「Chris Li · 12/1–12/5（周二–周六） · 可用 5 天 · 排期 3 天 · 60%」 |
| 「→」标记（v21） | 勾「显示全部日期」后「一 7→」「日 13→」等带 `class="wk-next"`、title「周日、周一的加班 / 调休计入下一周」；待定日「五 1」带 `cal-tag`、title「待定 全员：等 HR 通知」；不勾时表头「二 1 … 六 5、二 8、三 9」，周二没有被写错 |
| 打开时的范围（R32） | 重新载入和新开标签页，窗口都是 12/1–1/2（设置 1 / 3）；localStorage 里不再有 window |
| 表头菜单 | 单击日期表头弹出菜单：放假、调休上班、待定、加班、请假、打开日历（批量）；Esc 关闭；没有点任何标记 |
| 帮助 | 「ⓘ」点开 7 条说明，Esc 关闭 |
| 例会回顾 | 按钮「例会回顾：过去 2 周 + 未来 3 周」；点击后切到时间轴并最大化，范围 11/24–1/2；Esc 退出最大化 |
| 新增需求（U11） | 填 Priority、不选 Function：Function 下方出现「这条需求会放进 Developing，建议选择 Function（可以先不选）」；`addFormProblem({name, func: ''})` 返回空串（不拦截）；没有提交 |

未在冒烟里测、留给测试步骤：人员与权限保存、分组负载、显示范围保存、归档行修改和重新打开、表头标记保存、拖动、角色切换（plan 第 5 节 T2–T9）。

观察（请测试步骤留意）：v19 第一次在新标签页打开时，窗口是 11/21–12/26，不是设置的 12/1–1/2；之后 3 次重新载入、1 次新开标签页都是 12/1–1/2，没有再出现，原因没查到。`ensureTimeline` 只用 `viewDefaultWindow()` 建窗口，代码里没有别处改初始范围。

### 同步的文档

- `2026-11-30-ops-op-board-design.md`：§2 加 D24–D27；§3.1「6.已完成」；§5.2 配置页（分组列、四个显示范围参数）；§6.1 组名展开；§7 表头快速标记；§8.1 默认范围按设置、视图记忆去掉范围（R32）、周线与「周二–周六」（U9）；§8.4 例会回顾按钮；§8.5 Function 不必填（U11）；§9 加三行；§10 加「重新打开」。
- `verification/decision-traceability.md`：新增第 9 节，D24–D27、U8–U11、R27–R32 逐行写代码位置和证据。
- `verification/d1-d23-verification.md`：D9、D13、D21 各补一句第三轮的验证。
- `ux-test/ux-retest-report.md`：UX3-1（冷启动「主人接受」、原生全屏「主人实测正常」，第 11 节去掉已答复项）、UX3-2（TL-10 改引 `r3-impl/14`，WR-06 写明权限代码 v17 未改，单击小卡片、业务角色、拖动冲突退回列进第 11 节）、UX3-5（截图 13c 描述更正）、UX3-7（截图 13 只写看得到的「排期明细 ● 已改」）、REG-N2（引用主人消息 5、6，关闭）。

## 第 2 轮（2026-12-09 14:20–14:55，中国时间）

依据：`review.json`（verdict CHANGES_REQUESTED）、`review.md`、`test-report.md`（r1）。

### 开工核对

- `get_script_project`：线上 HEAD 的 Modified = 2026-12-09T04:45:03Z（中国时间 12:45），和 v21 建版本、更新部署的时间一致（部署 Updated 04:45:24Z）。v21 之后没有人改过线上代码，test-report 也写明测试期间没有推送。所以这一轮推送不会覆盖别人的改动；本轮没有再逐个文件比对 76 个文件（HEAD 内容就是第 1 轮 v21 推送的本地 `src\`）。
- 第 1 轮开工前（v18 → v19 之间）HEAD 是否被改过，本地没有办法查回来，见下面 N1。

### 逐条处理

| ID | 严重度 | 处理 |
|---|---|---|
| N1 | needs-change | 改正了第 1 轮「第 0 步」里那句不成立的说明（见上），用 warning 问了主人。**主人答复后关闭**：主人给其他同事开过项目编辑权限，同事可能轻微改过代码，主人认为不影响功能；那次改动没建版本，Apps Script 没有未建版本代码的历史，已被第 1 轮推送覆盖，不补回，以本地 `src\` 为准。按主人要求做了安全核对，结果见下面「N1 安全核对」，没有异常。17:50 的 801 修改是主人自己在看板上拖动的，保留，test-report 4.2 已记为「主人操作，已确认」 |
| N2 | needs-change | `verification/decision-traceability.md`：D27 → 「test-report T6、T8」，U10 → 「T5」，R31、R32 → 「T6」；第 9 节开头的部署版本改成 24 |
| UX4-1 | needs-change | `css_ux3.html`：设置弹窗 `.form-box.wide.set-box` 宽 `min(1180px, 96vw)`；人员表 `th`/`td` 不折行；列最小宽度：姓名 90、全名 130、邮箱 230、角色 92、每周天数 58、分组 100 px；滚动区 `max-height` 46vh → 60vh；姓名格里的「（你）」「新」用 `.name-cell` 横排。`js_people_admin.html`：每个文字输入框带 `title`（悬停看全文），输入时同步。自测（v24、窗口 1536 px 宽）：弹窗 1180 px，角色下拉 100 px 显示完整「管理员」「技术」「业务」，邮箱框 249 px、25 个邮箱 25 个完整放下，「删除」单行（21 px 高），表头单行（27 px），滚动区 495 px 高一次显示 14 行，没有横向滚动条。截图 `screens/impl-r2/people-table-v24.png`（已打开查看）。ux3-04 的重拍留给测试步骤 |
| UX4-2 | needs-change | 两处都做：`js_settings.html` 保存显示范围成功后调 `refreshQuietly(true)`（服务端现读并重建快照，不调 `setWindow`，本页范围不变，R32）；提示 `VIEW_SAVED` 改为「已保存。本页点「今天」立即生效；新打开的页面和其他人约 1 分钟后生效」 |
| UX4-3 | needs-change | 截图证据问题，属于测试步骤：请测试步骤重拍 ux3-27（Tech Owner 下拉候选「全组（5 人）」+ 5 条泳道和泳道头负载），补截或删改「Perry 10 天 200%」那句，并更正报告开头「48 张都打开看过」的说法。代码没有要改的地方 |
| UX4-4 | needs-change | 需要实测的场景，属于测试步骤：勾「显示全部日期」→ 周日（或周一）表头点「调休上班」→ 取消勾选 → 确认这一天仍显示、带「班」、下一周卡片 +1 天 → 菜单里删掉 → 核对工作日历页。代码路径已核对：`hiddenDatesFor` 不隐藏 `CAL.extra` 的日子，`weekStartsAround` 对有调休的周一把线画在周一，`calendarTagHtml` 写「班」；本轮没有写日历，留给测试步骤用 [TEST] 备注实测 |
| UX4-5 | suggestion | 用 warning 问了主人，**主人选 a**，并按编排会话建议把「→」改成和日期文字同色、字号不变。实现（v25）：`ConstantsUiUx3.js` 新常量 `WEEK_NEXT_WEEKDAY = 0`，`js_week_grid.html` `weekNextMarker` 只给周日加「→」；`css_ux3.html` `.wk-next` 颜色由 `#8f9bb3` 改成 `inherit`（本周时随表头变红），字号仍 10 px。跟着改了文字：悬停提示 `WEEK_NEXT_TIP` 「周日、周一的…」→「周日的加班 / 调休计入下一周」（周一不再带「→」，提示不再提周一）；帮助第 4 条改为「周日的加班 / 调休计入下一周（表头上带「→」的日子）；周一的计入同一周，统计周从周二开始。」统计口径（R10）不变 |
| UX4-6 | suggestion | `css_ux3.html` 状态字缩小（9.5 px、内边距 2 px、去掉右外边距）；`js_week_grid.html` 新增 `writeAxisLabel`、`axisLabelOverflows`、`AXIS_LABEL_MODE`：每个带状态字的标签按实际宽度量，离下一天文字不到 4 px（`UX.CAL_TAG_MIN_GAP_PX`）就改写成「16 假」（省掉星期），还不够就只画圆点，悬停照样能看到类型和备注；`js_header_mark.html` 的 `minorLabel`、`calendarTagHtml` 按 `WEEK_GRID.labelMode` 生成。见下面「自测中发现并修正的问题」 |
| UX4-7 | suggestion | `PEOPLE_SAVED` 改为「已保存，看板约 1–2 分钟后按新设置显示」（人员和分组都适用） |
| UX4-8 | suggestion | `ViewSettings.js` `apiSaveViewSettings`：值变了的参数和配置页里还没有的参数行都写上（日志里新追加的行改前值记空），第一次保存后 4 个参数都在配置页；设计文档 §5.2 同步 |
| UX4-9 / S4 | suggestion | 测试步骤的事：脚本避开页头「手动排序」按钮坐标、点击前确认目标元素；首次打开范围异常请测试步骤复核。本轮冒烟里重新载入 3 次，窗口都是 12/1–1/2 |
| S1、S2 | suggestion | 测试步骤的事：状态看板拖 [TEST] 卡片一次 + 保存失败退回一次；拖动保存测 3–5 次记最小、中位、最大 |
| S3 | suggestion | `js_api.html` `notifyConflict`：刷新完成后按 `QUIET.failed` 选提示，失败时显示新文字 `CONFLICT_REFRESH_FAILED`「此需求已被他人修改，读取最新数据失败，请点「刷新」」 |

### 改动的文件（8 个，没有新文件）

`css_ux3.html`、`js_people_admin.html`、`js_settings.html`、`js_api.html`、`js_week_grid.html`、`js_header_mark.html`、`ConstantsUiUx3.js`、`ViewSettings.js`。服务端只改了 `ViewSettings.js` 的 `apiSaveViewSettings`（权限、脚本锁、日志照旧，写入范围仍是参数块 I:J）。

### 部署

| 版本 | 内容 | 部署 |
|---|---|---|
| 22 | 上表全部改动，状态字用固定阈值「格宽 < 56 px 只画圆点」 | 「Ops Board 测试」先更新到 22 |
| 23 | 自测修正（见下），但建版本和最后一个文件 `ConstantsUiUx3` 的推送放在同一批并行发出，不能确定包含 `CAL_TAG_MIN_GAP_PX` | **不使用，没有部署** |
| 24 | 在全部推送完成后重新建的版本，内容同 23 | 「Ops Board 测试」更新到 24（14:50） |
| 25 | 主人答复后：UX4-5 选 a（`ConstantsUiUx3.js`、`js_week_grid.html`、`css_ux3.html` 三个文件，先推送完再单独建版本） | **「Ops Board 测试」= 25**（15:28） |

- `list_script_deployments`：「Ops Board 测试」`AKfycbxedk4D…` = 24；「PD 看板 应用」`AKfycbwjhSbC…` = 1，没有动；HEAD 部署照旧。
- 推送方式同第 1 轮：MCP `manage_script_content`（`merge: true`），每次贴本地文件全文；推送后项目文件仍是 76 个。

### N1 安全核对（2026-12-09 15:28 起，v25 推送之后；只读，没有修复任何东西）

| 项 | 方法 | 结果 |
|---|---|---|
| 项目文件清单 | `manage_script_content` 返回的线上文件清单对比本地 `src\` 的文件名（去掉扩展名） | 线上 76 个、本地 76 个，名称一一对应，没有多出或缺少的文件 |
| appsscript.json | `get_script_project`（`file_name: appsscript`）读线上内容，对比本地 `src\appsscript.json`；本地和 `src-v18-backup\appsscript.json` 做哈希比较 | 线上和本地逐项相同；本地和 v18 备份哈希相同。`oauthScopes` 仍是 spreadsheets、script.scriptapp、script.send_mail、userinfo.email 四项；`webapp.executeAs = USER_DEPLOYING`、`webapp.access = DOMAIN`；`executionApi.access = MYSELF` |
| 触发器 | 在 /exec 上以管理员身份 `google.script.run.listTriggers()`（只读维护函数，`ScriptApp.getProjectTriggers()`） | 5 个：`onSourceEdit`（ON_EDIT）、`onSourceChange`（ON_CHANGE）的 sourceId 都是测试副本 `1Twq8bEj…UlM4`；`dailyJob`（每天 7 点，Asia/Shanghai）、`digestTick`（每小时）、`snapshotTick`（每分钟）是定时触发器；`productionTriggerCount = 0`，正式表上没有触发器 |
| 部署 | `list_script_deployments` | 只有 3 个：HEAD（`AKfycbz0…`）、「PD 看板 应用」（`AKfycbwjhSbC…`，版本 1，更新时间 2026-11-30，没动）、「Ops Board 测试」（`AKfycbxedk4D…`，版本 25）。没有别人新建的部署 |

结论：没有异常，不需要 warning。

### 自测中发现并修正的问题（v22 → v24）

- v22 的固定阈值不对：默认 5 周、窗口 1536 px 时每天的表头格只有 44.28 px，小于 56 px，所有状态字都会变成圆点，主人要的「标记后表头马上显示假、班、待定」在默认视图里就看不到了。实测内容宽度：「三 16假」约 42.6 px，本周加粗、两个状态字的会挤到下一天。改成按每个标签的实际宽度判断、依次退到「16 假」和圆点（v24）。
- 本地预览（只改浏览器内存里的 `OB.data.calendar`，没有调用 `apiSaveCalendar`，重新载入后就没了）：默认 5 周下「三 9假」（本周、加粗）完整显示，「10?请」（两个状态字）和「16假」（放假划线）省掉星期，「三 23?」「五 1?」完整显示，和下一天的文字都隔开了。截图 `screens/impl-r2/header-tags-local-preview.png`（已打开查看）。重新载入后 `calendar.entries` 回到 1 条（只有 2027-01-01 待定）。

### 运行的检查和结果

| 检查 | 命令 | 结果 |
|---|---|---|
| 语法 | 每个 `.js` 跑 `node --check`；每个 `.html` 的 `<script>` 块跑 `new Function` | 最后一次（14:48，v24 的本地内容）：0 失败，27 个 script 块 |
| 文件长度 | 统计 `src\` 每个文件行数 | 最长仍是 `js_timeline.html` 753 行；本轮改的文件最长 `js_header_mark.html` 339 行 |
| 函数长度 | 本轮新加或改的函数 | `apiSaveViewSettings` 32 行、`writeAxisLabel` 12 行、`axisLabelOverflows` 7 行、`restoreAxisLabelMarkup` 24 行，都 < 120 |
| 重复声明 | grep 新名字 `AXIS_LABEL_MODE`、`writeAxisLabel`、`axisLabelOverflows`、`CAL_TAG_MIN_GAP_PX`、`CONFLICT_REFRESH_FAILED` | 各只定义一次；v22 的 `axisTooNarrowForTag`、`CAL_TAG_MIN_DAY_PX` 已全部删掉，没有残留引用 |
| 魔法数字 | 新数字都是命名常量：`CAL_TAG_MIN_GAP_PX = 4`（ConstantsUiUx3.js）；CSS 里的宽度在样式表里 | 无裸数字 |
| 密钥 | `Select-String` 查 `AKIA`、`BEGIN PRIVATE`、`client_secret`、`password:` | 0 处 |
| 中文文件写入 | — | 只用 fs_write / str_replace |

### /exec 冒烟自测（v22、v24；管理员 William，Playwright 连主人的 Chrome）

没有新建 [TEST] 行，没有保存任何设置、日历、人员或需求，表格没有写入，不需要清理。结束时关掉了 /exec 标签页，只剩 about:blank。

| 项 | 结果 |
|---|---|
| 新代码已加载 | v24 页面里 `writeAxisLabel` 存在，`CAL_TAG_MIN_GAP_PX = 4`，`VIEW_SAVED` 是新文字 |
| 设置连点 | v22：点「设置」后再强制点 4 次，`#form-modal .set-box` 只有 1 个 |
| 人员与权限页 | 见上表 UX4-1 的数字和截图 |
| 打开时的范围 | v22、v24 各重新载入，窗口都是 12/1–1/2（设置 1 / 3） |
| 表头状态字 | 见「自测中发现并修正的问题」 |
| 控制台 | 0 个页面错误；1 条 `csp.withgoogle.com` 502（Google 的 CSP 上报地址，不是看板请求），vis 的 `horizontalScrollKey` 选项告警是既有的 |

v25 冒烟（主人答复之后）：重新载入后 `UX.WEEK_NEXT_WEEKDAY = 0`、提示为新文字；勾「显示全部日期」后只有「日 13→」「日 27→」带「→」，颜色 `rgb(77, 77, 77)` 和日期文字相同，title「周日的加班 / 调休计入下一周」；「一 7」「一 21」不带「→」；取消勾选，`VS.showAllDates` 恢复为 false。截图 `screens/impl-r2/week-next-sunday-only-v25.png`（已打开查看）。没有写入任何数据，标签页已关闭。语法检查（v25 本地内容）：0 失败，27 个 script 块。

留给测试步骤：UX4-3 重拍、UX4-4 周日调休上班实测、显示范围保存后新开页面的生效时间（UX4-2）、第一次保存后配置页 4 个参数（UX4-8，测试后按 plan 5.4 处理参数值）、S1、S2、UX4-9 复核，以及重拍 ux3-04 和表头状态字截图。

### 同步的文档

- `2026-11-30-ops-op-board-design.md`：§5.2 配置页参数说明（UX4-8、UX4-2）；§7 表头快速标记补状态字的三种写法（UX4-6）；§8.1 U9 那一条改成「→」只标周日、和日期文字同色（主人 12/9 答复 UX4-5 选 a，改的是 U9 的显示细节，统计口径和 R10 不变）。没有新增 D、Q、R、U 编号。
- `verification/decision-traceability.md`：N2 的四处证据；D26、D27、U9、U10、R31 行补第 2 轮改动；第 9 节开头的部署版本（25）。
- `workflow-ux3/test-report.md` 4.2：801 的差异补记「主人操作，已确认」。
- `ux-test/ux-retest-report.md`：本轮没有改（UX3-1、UX3-2 的修正第 1 轮已做，审查没有再提）。

## 第 2 轮补充：D28 排期明细改动后同步发布日期（2026-12-09，测试步骤里实现）

主人原话：「拖动之后，发布时间在数据源文件中跟着要改一下」（经编排会话转达，主人 12/8 决定）。推翻设计 §5.1「预计发布时间不会被明细自动改动，只提示」，记为 D28（设计文档 §2、§5.1，对照表第 9 节）。

### 改动

| 文件 | 内容 |
|---|---|
| `ScheduleEtaSync.js`（新，189 行） | `normalizeReleaseRequest_`（前端带来的 `{expected, restore, skip}`）、`checkReleaseLocked_`（看板上的有效发布日期和表格不同 → `conflictError_`）、`syncReleaseFromSchedule_`（新发布日期 = 明细最晚结束日；和有效发布日期不同时按 `releaseColumnKey_` 写 N 或 O；`restore` 时 `restoreReleaseCells_` 把 N、O 写回原值，O 原为空就清空）、`writeReleaseCell_`（写格子、更新行记录、出日志）。日志原因「排期明细结束日变化，同步发布日期」；撤销写「撤销拖动，发布日期恢复为拖动前的值」。维护入口 `maintenanceSyncRelease(number, dryRun)`（`requireAdmin_`，来源「维护」）、`debugReleaseMismatch()`（只读清单） |
| `ScheduleWrite.js` | `apiSaveSchedule(number, rows, version, release)`；`saveScheduleLocked_` 在明细版本检查之后加发布日期冲突检查，两项都通过才写；`writeScheduleLocked_` 写完明细和人天/Tech Owner/计划开始后调用 `syncReleaseFromSchedule_`，日志一次追加；返回值加 `release`（changed、eta、etaUpdated、effectiveEta、previous） |
| `DrawerWrite.js` | 信息栏同时改了「预计发布」字段时 `skip`（以手填为准，冲突由字段旧值检查）；否则带 `schedule.release.expected` 做冲突检查并同步 |
| `js_schedule_edit.html` | 拖动时 `ctx.prevRelease` 记下拖动前的 N、O、有效值；松手后 `localReleaseSync` 本地先改发布日期、`refreshReleaseFlag` 移旗标；保存带 `{expected, restore}`；成功提示 `showScheduleSavedToast`：日期变了写「已保存，发布日期同步为 12/14」，没变照旧「排期已保存」；撤销写「已撤销，发布日期恢复为 12/13」；失败 `revertMove` 连发布日期一起退回 |
| `js_local_item.html` | `releaseOf`、`localReleaseSync`（和服务端同一规则）、`applyReleaseLocally`；信息栏保存的本地预览也按新明细算发布日期 |
| `js_drawer_save.html` | 请求带 `release.expected`（信息栏里发布日期字段的原值）；保存后没改过的「预计发布」输入框换成同步值；提示 `releaseSyncedText` |
| `ConstantsUiUx3.js` | `RELEASE_SYNCED`、`RELEASE_RESTORED` |

权限：沿用 `EDIT_SCHEDULE`（业务角色没有，拖不了也不会触发）。已归档行不在 OP List，`findRowByNumber_` 找不到，不参与同步。

### 检查与部署

- 语法：`node --check` 全部 .js 0 失败；HTML `<script>` 块 `new Function` 检查输出 OK；文件行数最长 `js_timeline.html` 752（未改），本轮改动的文件最长 `js_schedule_edit.html` 522。
- 推送：`manage_script_content`（`merge: true`）7 个文件，项目文件 77 个（新增 ScheduleEtaSync）。`js_local_item` 第一次推送超时，`get_script_project` 读回是旧内容，重推成功。
- 版本 26（2026-12-09 17:11 中国时间），「Ops Board 测试」= 26；「PD 看板 应用」= 1 未动。
- /exec 重新载入后 `localReleaseSync`、`refreshReleaseFlag`、`RELEASE_SYNCED` 都存在。

### 801 一次性同步（主人指定，只做这一条）

- `debugReleaseMismatch()` 上线时只返回 801（明细最晚结束 12/14，有效发布日期 12/9）。
- `maintenanceSyncRelease('801', true)` 预演：不写。`maintenanceSyncRelease('801', false)`：OP List 801 N 列 12/9 保留，O 列（更新发布时间）写 12/14；变更日志一行（17:13:34，来源「维护」，原因「上线后一次性同步：排期明细结束日变化，同步发布日期（D28）」）。这一行是正式数据，测试清理后保留在变更日志第 146 行。
- 其他「排期明细超出发布日期」的需求：上线时除 801 外没有（清单为空），风险清单该组为 0（截图 r2-46）。

## 交接状态（2026-12-09 17:35，workflow 停止，后续在 Trae 上继续）

- 部署：「Ops Board 测试」= **v26**（17:11），是最终版本，代码完整；「PD 看板 应用」= v1 未动。v26 = v25（第三轮 D24–D27、U8–U11、R27–R32，第 2 轮审查修正 UX4-1/2/5/6/7/8、S3、N2）+ D28。
- 本地 src 与线上：文件 77 / 77 一一对应；v26 的 7 个文件用本地全文推送，其余 70 个 v25 后未改。没有逐字读回比对，接手时建议整项目比对一次。
- 测试：test-report「第 2 轮」R2-1（24 项）和 R2-D28（9 项）都通过；未测项、review 各项状态、已知问题 K1（显示全部日期时周日表头点击区压到周一）、「排期明细超出发布日期」清单都写在 test-report「第 2 轮交接状态」。
- 数据：[TEST] 数据已全部清理，OP List 92 条、Closed OP 483 行、透视表 441 / 441、配置 25 人与基线一致；801 的 O 列 12/14 和变更日志第 146 行是正式数据，保留。
