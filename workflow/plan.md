# Ops × Tech 项目看板 实现计划（P0–P4，测试副本）

- 作者：William.He（计划整理：Kiro）
- 日期：2026-11-30
- 唯一需求来源：`d:/code/kiroWP/docs/active/ops-op-board/2026-11-30-ops-op-board-design.md`（下称「设计」）
- 开工准备：`d:/code/kiroWP/docs/active/ops-op-board/workflow/preflight.md`（下称「preflight」，含主人 11 题的回答）
- 范围：设计 §13 的 P0–P4，全部只在测试副本上做。P5（接入正式表）不在本次范围，要等主人另行批准。
- 状态：**定稿**。第 1 节 Q1–Q8 主人 11/30 已确认：全部按建议执行；Q3 另加风险项「缺人天或缺计划开始」；Q7 不发链接给 Perry，主人已确认 @yami.com 账号可识别。第 1 节末尾的 R1–R21 主人没有异议，R22、R23 是按主人答复补写的。
- FEAT 文件：`d:/code/kiroWP/docs/active/ops-op-board/workflow/features/task-ops-op-board/`（`task.json`、`context.json`、`features/FEAT-001.json` … `FEAT-005.json`）

## 0. 总览

| FEAT | 阶段 | 内容 | 覆盖的决策 | 计划任务 |
|---|---|---|---|---|
| FEAT-001 | P0 | 备份、测试副本数据修正、加「计划开始」列、Closed OP 列规范、建辅助表格和配置页、建 Apps Script 项目并打通推送 / 部署 / 运行 | D19、D21（计数器初值）、§5、§13 P0 | 1–4 |
| FEAT-002 | P1 | 表格模型、编号、排序与新增区移入、归档、移动 Hold、批量处理终态（预览）、编辑触发器、每日任务、变更日志 | D2、D3、D4、D5、D6、D21 | 5–9 |
| FEAT-003 | P2 | 只读看板：数据服务、时间轴（两种分组、滚动、缩放、越界标记）、状态看板、风险清单、例会视图（含保存基线） | D1、D10、D11、D15、D16（表格侧）、D17、D18（显示）、D22 | 10–12 |
| FEAT-004 | P3 | 写回：权限、冲突检查、拖动改状态和日期、排期明细编辑、确认截止、新增工作、移回、管理员按钮 | D1、D2（看板后排序）、D4、D6、D7、D9、D14、D16、D20、D21 | 13–16 |
| FEAT-005 | P4 | 工作日历、产能负载与 20% 预留、延期计算与管理员修改、铃铛提醒、汇总邮件与频率设置 | D8、D12、D13、D14、D18、D20、D23 | 17–21 |

FEAT 必须按顺序执行：每个 FEAT 都依赖前一个的代码和测试副本状态。五个 FEAT 之后是修复 + 审查循环，最后是原有的 final-report 步骤。

环境现状（本步骤核实）：
- Apps Script API 可用：`get_script_project get` 读到主人 11/30 建的「PD Project Dashboard」测试页（前两次调用返回 503，之后成功；遇到 503 等一分钟重试，连续失败再请主人检查 https://script.google.com/home/usersettings）。
- Playwright 连接的 Chrome（CDP localhost:9222）主人已经登录公司 Google 账号（编排会话 11/30 通知）。截图时如果又退出登录，用 warning 暂停，请主人重新登录。
- 本机：node v24.7.0、python 3.13.7。`node --check` 不认 `.gs` 扩展名，所以本地服务端源码用 `.js`。

## 1. 已确认的决定

### Q1 Closed OP 列规范（按建议）

- 在 Closed OP 的 M 列（Comment）右边插入 5 列：N `完成日期`、O `确认截止时间`、P `计划开始`、Q `更新发布时间`、R `10/13 Exp`。
- 右侧两个透视表（现在在 O2、R2）随插入整体右移 5 列，到 T2、W2。数据源仍是 A:M，统计结果不变。改前改后各读一次透视表结果逐项比对（当前 Product Manager 合计 435、Function 合计 435）。
- 历史行的完成日期留空。只有脚本归档的行写完成日期（归档当天，中国时间）。
- 第 437–476 行（40 行，按 OP List 列序贴的）：K→J（Tech Owner）、L→K（人天）、N→L（预计发布）、M→O（确认截止时间）、J→R（10/13 Exp）；原来 O、P 两格里是日期的移到 Q（更新发布时间），是文字的移到 M（Comment）。
- 第 399–435 行：M（Comment 列）里是日期的移到 Q（更新发布时间）；N 列里的备注移回 M。M 里本来就是文字的不动。
- 先把每一行改前改后的值写进对照表，再动手。其他历史行、人名、人天文字、OP 号都不动。

### Q2 看板上改发布日期写哪一列（按建议）

N（预计发布时间）为空时写 N；N 已有值时写 O（更新发布时间），N 保留最初的日期。确认逾期的顺延也在有效 ETA 上累加，写 O。

### Q3 缺开始或结束的需求（按建议，另加风险项）

- 有发布日期、没有计划开始、也没有人天：只在发布日画旗标，旗标旁写完整名称，不计负载。
- 有计划开始、没有发布日期：有人天就按人天往后推算结束日，照常计负载；没有人天就只在开始日画一个点，不计负载。
- 详情里提示「缺人天 / 缺计划开始 / 缺发布日期」。
- **风险清单加一项「缺人天或缺计划开始」**（主人要求）：定义见 R23。

### Q4 已完成（已归档）的工作算不算当周负载（按建议）

算。完成那几周的投入照样计入那几周的负载（有排期明细按明细，没有就按默认规则）。已合并、已取消、Hold 不算。Closed OP 里脚本归档之前的历史行（完成日期为空）不算。

### Q5 不计入产能的人怎么显示（按建议）

- 配置为「计入产能 = N」的人（James、Aiden、William），在本周期或当前可视范围内有排期（排期明细，或者 Tech Owner 里有他），才显示泳道；都没有就不显示。计入产能的 5 名开发始终显示泳道。
- James、Aiden 的泳道按本人当周的可用天数显示负载百分比和颜色。William 按设计只显示投入天数，不算百分比。
- 团队产能汇总分两部分：「固定产能」是计入产能 = Y 的人；「临时投入」是其他技术角色在周期内的实际投入天数。William 的天数不进汇总。
- 「计入产能」仍在配置页，主人随时可改。改成 Y 以后这个人就算进固定产能。

### Q6 OP List 的「New No. →→→」和 `=max(A:A)+1`（按建议）

删掉。插入「计划开始」列后，它们从 Q1、R1 移到 R1、S1：清空 R1 的文字和 S1 的公式，T1 的流程文字保留。新行的 A 列由脚本自动填。

### Q7 Perry 的访问测试（主人答复）

不发链接给 Perry。主人已确认「Perry 能识别」，对照表写「主人确认 @yami.com 账号可识别」。代码侧另用 `debugIdentity(email)` 验证域名规则（见第 16 项），这只是读配置，不访问任何人。

### Q8 还没有例会基线时（按建议）

FEAT-003 部署后，用管理员身份在看板上点一次「保存基线」，基线日期 = 当天。没有基线时，§8.0 第 5 条不生效，只按第 1–4 条显示。

### 已采用的理解（主人无异议）

- R1 `7.已取消` 和 `6.已完成` 完全一样（preflight 第 9 题）：表格或看板改成 7 立即归档；状态看板有这一列，拖进去先确认；时间轴灰色。OP List 状态下拉框里本来就有 `7.已取消`。
- R2 Closed OP 状态按完整文字识别：`5.已完成`、`6.已完成` = 已完成；`6.已取消`、`7.已取消` = 已取消；`7.已合并`、`8.已合并` = 已合并；`8.Hold`、`9.Hold` = Hold；其他原样显示为灰色。
- R3 Priority 只认数字。文字（例如 `Ad Hoc`）按没有 Priority：排序放最后，也不会从新增区移入 Developing。
- R4 同优先级按添加日期从早到晚排。
- R5 归档追加位置 = Closed OP 数据列（A–R）里最后一个非空行的下一行。A 列有空编号的历史行（第 27、431、432 行），只看 A 列会覆盖数据。
- R6 编号重复时，看板按编号找到多行，拒绝写入并提示「编号重复，请先在表格里修正」，不猜是哪一行。
- R7 访问者是 @yamibuy.com 或 @yami.com、但不在配置页：只读，不能改任何内容。其他域名：显示无权限页。
- R8 人名按 `/` 拆分，去首尾空格、忽略大小写，名、全名、邮箱前缀都认。只写「Chris」时取技术角色的 chris.li，并列进数据问题。配置页以外的人名原样单独成一条泳道，也列进数据问题。脚本写回 Tech Owner 时用配置页的「姓名」，同名的人（Chris）写全名。
- R9 「数据问题」作为风险清单的最后一组：无 OP 号、OP 号重复、编号重复、无法识别的人名、同名默认、无法识别的日期（例如 `9/18/20226`、`ASAP`）。
- R10 「本周」：周日、周一算到下一个周二开始的那周。今天 11/30 是周一，所以周期是 12/1–12/26。
- R11 每日定时任务在中国时间 07:00 运行（排序、Adhoc 兜底扫描、延期计算）。汇总邮件用每小时运行一次的触发器。
- R12 确认逾期天数 = 确认截止次日到今天（含）之间的工作日数，按全员日历算，至少 1 天才算逾期。开发逾期同样从有效 ETA 次日算。
- R13 确认逾期的顺延按差额做：每次只补「应顺延天数 − 已顺延天数」，已顺延天数记在脚本属性里，不会重复叠加。管理员改了顺延天数后，同样按差额补或退。
- R14 不改表格时区（洛杉矶）。脚本读日期时按表格时区格式化成纯日期；写日期时按表格时区构造当天 0 点（或写 `M/d/yyyy` 文本让表格按 locale en 解析），避免差一天。「今天」按中国时间。
- R15 测试期间的安全限制：邮件收件人硬限制为 william.he@yamibuy.com；辅助表格不共享给任何人；所有写入和建触发器前检查表格 ID，等于正式表 ID 就直接报错。
- R16 改日期时「原因」可以填，不强制。管理员改延期标注必须填原因。
- R17 排期明细只挂到 OP List 的需求，以及 Closed OP 里「完成日期」有值的行（脚本归档的）。
- R18 提醒去重：同一需求、同一类提醒，条件没变就不重复生成。Waiting Pool 提醒里的日期变了，重新提醒。
- R19 编辑触发器拿不到操作人邮箱时，变更日志写「(未知)」。多格粘贴拿不到旧值时，旧值写「(多格编辑)」。
- R20 分区标题行、新增区的那行表头、没有 Project Name 的行（357、393）不参与编号、排序、显示和统计。
- R21 设计 §1 写「不在本期范围：邮件提醒」，后来定的 D23 加了汇总邮件，按 D23 做。
- R22 **服务端函数的访问控制**（落实设计 §4「权限在服务端检查」）：网页应用以 William 身份执行，任何访问者都能用 `google.script.run` 调用所有不以 `_` 结尾的顶层函数。所以：
  - 内部函数一律以 `_` 结尾。
  - 对外的 `api*` 函数第一行做权限检查（§9）。
  - 维护函数（`ping`、`debug*`、`run*`、`installTriggers`、`listTriggers`）第一行调用 `requireAdmin_()`：访问者邮箱不为空且不是管理员就拒绝。编辑器运行和定时触发时访问者是 William 或空，可以通过。
  - 定时触发的 `dailyJob`、`digestTick` 同样用 `requireAdmin_()`。
  - `onSourceEdit(e)` 先确认 `e.range.getSheet` 是函数、并且 `e.source.getId()` 等于测试副本 ID，否则直接返回。`google.script.run` 传不了 Range 对象，伪造不了。
- R23 **风险项「缺人天或缺计划开始」**（Q3 补充）：看板显示范围内（§8.0）、状态 1–5、没有排期明细，并且人天为空或计划开始为空的需求。每条写明缺哪一项，以及负载是「按推算计入」（例如有人天、缺计划开始，按人天往前推算）还是「未计入」（例如只有发布日期）。

## 2. 源码布局

本地源码副本：`d:/code/kiroWP/docs/active/ops-op-board/src/`，和 Apps Script 项目文件一一对应。推送时文件名去掉扩展名：`.js` → `SERVER_JS`，`.html` → `HTML`，`appsscript.json` → `JSON`（名字 `appsscript`）。每个文件开头写说明和 `@author William.He`。函数不超过 120 行，文件不超过 800 行，常量都放 `Constants.js`。

| 文件 | 内容 | FEAT |
|---|---|---|
| `appsscript.json` | `timeZone: Asia/Shanghai`、`runtimeVersion: V8`、`webapp: {executeAs: USER_DEPLOYING, access: DOMAIN}`、`executionApi: {access: MYSELF}`、显式 `oauthScopes`（spreadsheets、script.scriptapp、script.send_mail、userinfo.email） | 001 |
| `Constants.js` | 测试副本 ID、辅助表格 ID、正式表 ID（只用于拦截）、页名、表头别名、分区标题、状态表、角色、域名白名单、颜色、天数和比例的默认值、锁超时、定时任务时刻、邮件白名单 | 001 起逐步加 |
| `Guard.js` | `assertNotProduction_(id)`、`requireAdmin_()`、`isRealEditEvent_(e)`；打开数据源统一走 `openSource_()` / `openAux_()` | 001 |
| `Config.js` | 读配置页人员和参数块、人名匹配、访问者身份和域名检查、编号计数器读写 | 001、002 |
| `Maintenance.js` | 维护入口（都先 `requireAdmin_()`）：`ping`、`debugIdentity`、`debugSnapshot`、`debugBoardSummary`、`debugLoad`、`installTriggers`、`listTriggers`、`runSortNow`、`runNumberingNow`、`runDailyJobNow`、`runBatchTerminal(dryRun)` | 001 起 |
| `SheetModel.js` | 表头映射、分区识别、需求行解析、日期工具、OP 号识别、状态归一、按编号定位行 | 002 |
| `ChangeLog.js` | 追加变更日志 | 002 |
| `Numbering.js` | 计数器、补编号 | 002 |
| `Sorting.js` | 新增区移入 Developing、Developing 排序 | 002 |
| `Archive.js` | 归档到 Closed OP、移到 Waiting Pool、移回 Developing、批量处理终态 | 002 |
| `Triggers.js` | `onSourceEdit(e)`、`dailyJob()`、`digestTick()`（FEAT-005 加） | 002、005 |
| `WorkCalendar.js` | 周期计算、工作日判断、每人可用天数；FEAT-005 加例外读写 | 003、005 |
| `Schedule.js` | 默认推算（§6.1、Q3）、读排期明细 | 003 |
| `BoardData.js` | 组装看板数据、§8.0 显示规则、数据问题清单、风险清单数据 | 003 |
| `Baseline.js` | 保存基线、例会视图差异 | 003 |
| `Permissions.js` | 角色解析（003），完整权限矩阵（004） | 003、004 |
| `WebApp.js` | `doGet`、`include`、所有 `api*` 入口（统一 try/catch，返回 `{ok, data}` 或 `{ok:false, error:{code, message}}`，不把堆栈返回给前端） | 001 起 |
| `WriteApi.js` | 字段写回与冲突检查、改状态、新增、移回、管理员按钮 | 004 |
| `ScheduleWrite.js` | 保存排期明细、同步 OP List 的人天 / Tech Owner / 计划开始和「由看板维护」批注 | 004 |
| `Load.js` | 每人每周负载、20% 预留、被挤出的需求、团队汇总 | 005 |
| `Delay.js` | 确认逾期顺延、开发逾期、管理员覆盖 | 005 |
| `Reminders.js` | 铃铛提醒的生成、去重、标记已处理 | 005 |
| `Mail.js` | 汇总邮件内容、频率判断、白名单 | 005 |
| `index.html` | 页面骨架，CDN：`https://unpkg.com/vis-timeline@7.7.3/standalone/umd/vis-timeline-graph2d.min.js` + `https://unpkg.com/vis-timeline@7.7.3/styles/vis-timeline-graph2d.min.css`、`https://cdn.jsdelivr.net/npm/sortablejs@1.15.2/Sortable.min.js`，用 `<?!= include('…') ?>` 引入下面的片段 | 003 |
| `css_main.html` | 样式 | 003 起 |
| `js_api.html` | `google.script.run` 的 Promise 封装、冲突和错误提示 | 003 |
| `js_state.html` | 状态、筛选、localStorage 记住视图 | 003 |
| `js_timeline.html` | 时间轴 | 003、004、005 |
| `js_kanban.html` | 状态看板（004 加拖动） | 003、004 |
| `js_risk.html` | 风险清单、数据问题 | 003、005 |
| `js_meeting.html` | 例会视图 | 003 |
| `js_dialogs.html` | 需求详情抽屉、新增表单、排期明细编辑 | 004 |
| `js_admin.html` | 铃铛、设置面板、日历对话框、延期修改对话框 | 005 |
| `js_main.html` | 启动、标签页、5 分钟自动刷新、刷新按钮 | 003 |

## 3. 推送、部署、运行函数

- **推送**：`manage_script_content`（`action: update`，`merge: true`），每次传改动过的文件，`source` 必须和本地文件内容完全一致。本地先改、先过静态检查，再推送。
- **静态检查**（每次推送前都跑，PowerShell）：
  - 服务端：`Get-ChildItem d:\code\kiroWP\docs\active\ops-op-board\src\*.js | ForEach-Object { node --check $_.FullName; if ($LASTEXITCODE) { "FAIL $($_.Name)" } }`，没有 FAIL 才算通过。
  - 前端片段：`node -e "const fs=require('fs'),p=require('path');const d=process.argv[1];let bad=0;for(const f of fs.readdirSync(d).filter(n=>n.endsWith('.html'))){const s=fs.readFileSync(p.join(d,f),'utf8');for(const m of s.matchAll(/<script>([\s\S]*?)<\/script>/g)){try{new Function(m[1])}catch(e){bad++;console.log(f+': '+e.message)}}}console.log(bad?'FAIL':'OK');process.exitCode=bad?1:0" d:\code\kiroWP\docs\active\ops-op-board\src`，输出 OK 才算通过（本步骤已在临时目录试过，能抓到语法错误）。片段里的 `<script>` 不要带属性，否则这条检查匹配不到。
  - 行数：`Get-ChildItem d:\code\kiroWP\docs\active\ops-op-board\src\* | ForEach-Object { "{0} {1}" -f (Get-Content $_.FullName).Count, $_.Name }`，每个文件不超过 800 行。
- **部署**：只建一个网页应用部署（`manage_deployment create`，说明「Ops Board 测试」），记下 `deployment_id` 和 `/exec` 链接，以后一直用这一个，链接不变。阶段完成时：`manage_script_version create` → `manage_deployment update`（`deployment_id` + 新 `version_number`）。开发中用 HEAD 部署的 `/dev` 链接看最新代码（`list_script_deployments` 能查到）。
- **运行维护函数**，按顺序试，选定的方式写进 FEAT-001 的 findings，后面的 FEAT 照用：
  1. `run_script_function`（`dev_mode: true`）运行 `ping`。它要求有 API Executable 入口，并且脚本和 MCP 的 OAuth 客户端在同一个 Cloud 项目里，很可能不满足。
  2. Playwright 打开 `/dev` 页面，用 `browser_evaluate` 执行 `new Promise((ok, ng) => google.script.run.withSuccessHandler(ok).withFailureHandler(e => ng(String(e))).ping())`，拿返回值。维护函数都有 `requireAdmin_()`，只有 William 能跑通（R22）。
  3. Playwright 打开 `https://script.google.com/home/projects/<scriptId>/edit`，在工具栏选函数、点「运行」，从「执行日志」读结果。
  - 第一次授权只能走 2（网页应用的授权页）或 3（编辑器的授权弹窗），按第 4 节暂停请主人点「允许」。不要求主人去改 Cloud 项目。
- **触发器**只能由 `installTriggers()` 建，只建在测试副本上。`manage_script_trigger list` 依赖 Execution API；用不了时运行 `listTriggers()` 看返回值。
- **表格编辑触发器的验证必须在浏览器里改表格**：google-sheets MCP 走 Sheets API，脚本和 API 的写入都不会触发 onEdit。验证编号、归档、移动 Hold、Adhoc 实时提醒时，用 Playwright 在测试副本网页里选格子、输入、回车。准备数据、读结果用 MCP。

## 4. 需要主人本人做的事（暂停点）

| 时机 | 要主人做什么 | 怎么暂停 |
|---|---|---|
| FEAT-001 第一次运行函数，或第一次打开 `/dev`、`/exec` | 在弹出的授权页里选 william.he@yamibuy.com，点「审核权限」→「允许」。权限包括：读写表格、发邮件、管理触发器、读取邮箱地址 | warning，写明在 Playwright 连接的 Chrome 的哪个标签页、点哪个按钮 |
| 以后改了 `oauthScopes`、需要重新授权时 | 同上 | warning |
| 任何时候 google_workspace 返回「ACTION REQUIRED」 | 打开返回的 OAuth 网址重新授权，不绕过 | warning，附上网址 |
| 任何时候截图发现 Chrome 退出了 Google | 在 Playwright 连接的 Chrome 里重新登录 william.he@yamibuy.com | warning |
| 任何时候设计没覆盖、或和测试副本数据冲突 | 主人决定 | warning，写清冲突和可选做法，不自行决定 |

## 5. 对照表与证据

- 对照表：`d:/code/kiroWP/docs/active/ops-op-board/verification/d1-d23-verification.md`。FEAT-001 建骨架，每个 FEAT 填自己负责的行，修复 + 审查循环里补齐。
- 表格列：`# | 决策或要求 | 设计章节 | 在测试副本上做了什么 | 证据 | 结论（通过 / 不通过 / 未测及原因） | FEAT`。
- 行：
  - D1–D23 各一行。
  - brief 的必测项各一行：编号、排序、新增区移入、归档、移动 Hold、Adhoc 识别和提醒、两个入口的新增双向同步、写回冲突、三种角色、多人排期明细、工作日历五种类型、确认逾期顺延和管理员修改、负载和 20% 预留、邮件频率和实际收到、时间轴滚动 / 缩放 / 越界标记。
  - preflight 回答和第 1 节决定各一行：7.已取消、批量处理终态、忽略无名称行、人名匹配、域名限制（写「主人确认 @yami.com 账号可识别」+ `debugIdentity` 结果）、无 OP 号、不计入产能人员的泳道、缺人天或缺计划开始、Closed OP 列规范与透视表不变、服务端访问控制（R22）。
- 证据写法，一条证据写一行：
  - 表格读数：`<页>!<区域>` 改前和改后的关键单元格值，原样贴出。
  - 日志：变更日志第几行，`时间 | 操作人 | 编号 | 字段 | 旧值 | 新值 | 来源 | 原因`。
  - 执行记录：`get_script_activity processes` 里的函数名、时间、状态，或维护函数的返回值原文。
  - 截图：`screenshots/<FEAT 号>-<视图>-<序号>.png`，例如 `screenshots/F3-timeline-by-person-01.png`。每张都用 `read_file` 打开看过，后面写一句看到了什么。
  - 邮件：`search_gmail_messages` 查到的主题、收到时间、message id。
- 测试数据：需要新造的测试行，Project Name 以 `[TEST]` 开头，在对照表末尾列出编号和用途。
- 备份记录写在对照表开头：备份文件名、Drive 文件 ID、时间。

## 6. 任务清单

### P0（FEAT-001）

- [x] 1. 开工检查和第一次备份。（§13 P0、§14、brief 约束）
  - 做：`get_script_project list` 确认 Apps Script API 能用；Playwright 打开测试副本，确认没有跳到登录页；`copy_drive_file` 把测试副本复制成「[BACKUP P0前 2026-11-30] [TEST] Ops Project List」放 Drive 根目录；读 Closed OP 透视表结果 `O2:P34`、`R2:S22` 记进对照表。
  - 文件：`verification/d1-d23-verification.md`（建骨架，含备份记录）。
  - 验证：备份文件能用 Drive 搜到；对照表里记了两个透视表的每一行，两个合计都是 435。
- [x] 2. 测试副本数据修正。（§13 P0、§5.1、D19、preflight 5.4，Q1、Q6）
  - 做 OP List（google-sheets / google_workspace MCP）：E57 `Chirs` → `Chris Li`；清空 A102（重复的 840，FEAT-002 由计数器重新编号）；在 M、N 之间插入一列，N1 填 `计划开始`，第 99 行新增区表头这一格留空；按 Q6 清空 R1 和 S1。
  - 做 Closed OP：A348 `6649` → `649`、A349 `6648` → `648`；然后按这个顺序做 Q1：
    1. 先读第 399–476 行 A:P 的快照，按 Q1 规则算出每行改后的 A:R 值，改前改后都写进对照表。
    2. 在 M 列右边插入 5 列，N1–R1 填表头。
    3. 把第 399–476 行的 A:R 按算好的值整行写入。
    4. 清掉这些行被挤到 S:U 的旧值。先确认这些格子不在透视表的输出范围里（透视表在 T2、W2，只到第 34 行左右）。
  - 验证：
    - 读 OP List `A1:T5`、`A57:F57`、`A98:Q105`：表头依次是 …确认截止时间、计划开始、预计发布时间、更新发布时间、Comment…，A2、A4 的合并范围变成 A:Q，R1、S1 为空。
    - 读 Closed OP `A1:R1` 和第 399–476 行抽样，S399:U476 为空。
    - 读新位置的两个透视表（`T2:U34`、`W2:X22`），每一行都和改前一致。
- [x] 3. 建辅助表格「Ops Board 数据（测试）」。（§5.2、§8.6、preflight 5.5）
  - 做：`create_spreadsheet` 建在 William 的 Drive 根目录，不共享。页和表头：
    - `配置`：A–G 为 姓名、全名、邮箱、角色、计入产能、默认每周天数、备注，预填 preflight 5.5 的 25 人；I–J 为参数块（参数名 | 值）：插单预留比例 0.2、时区 Asia/Shanghai、周期周数 4、邮件频率 每周、发送星期 周二、发送时间 9、编号计数器 849。
    - `排期明细`：编号、人员、开始、结束、投入天数、备注、更新人、更新时间。
    - `工作日历`：日期、类型、人员、备注。
    - `变更日志`：时间、操作人、编号、字段、旧值、新值、来源、原因。
    - `延期标注`：编号、归属、顺延天数（覆盖值）、原因、修改人、时间。
    - `例会基线`：基线日期、编号、状态、计划开始、预计发布、更新发布、Tech Owner。
    - `提醒`：时间、类型、编号、内容、状态、处理人、处理时间、条件签名。铃铛的「已处理」需要存下来，设计 §5.2 没列这一页，这只是存储需要，不加新规则。
  - 验证：逐页读表头；配置页 25 行（管理员 1、技术 7、业务 17，计入产能 Y 的 5 人）；计数器 849（6649、6648 改完后两页最大编号是 849）。
- [x] 4. 建 Apps Script 项目骨架，打通推送、部署和运行。（§4，R15、R22）
  - 实际执行（11/30）：主人要求复用已有独立项目「PD Project Dashboard」，**最终 script ID = `1T__5Fh_EXh6qlZsos_48W78pkuaIPQAiaY4_k5I_S8w6O_At8IWFd_SC`**（原来只有几行 doGet 测试代码，已整体替换；主人原部署「PD 看板 应用」保留）。新部署「Ops Board 测试」ID `AKfycbxedk4Dl0KtwjfggtngjBr1E7lhkPPLC6-cpOYitJoMGZID91yxJtu8vuk_olkuAiKV-A`；HEAD `/dev` 部署 ID `AKfycbz0ABw15EiZHI3QrFkZmigN3HjQnRT6q1jjiGzsMttP`。`run_script_function` 返回 403，维护函数改用 /dev + `google.script.run`（见 FEAT-001 findings）。上面「不要动 PD Project Dashboard」的说明已由主人改为「用它」。重试时另建的「Ops Board（测试）」`1OEclF-YnSa8Q37UKUolxXDymd2-MTwdI0WmyrlgK5YUxxdfNudC6xkrJ` 未使用、未删除，待主人清理。
  - 做：`manage_script_project create`，标题「Ops Board（测试）」，放 Drive 根目录；写并推送 `appsscript.json`、`Constants.js`、`Guard.js`、`Config.js`（读配置、识别访问者）、`Maintenance.js`（`ping` 返回两张表的标题、表格时区、脚本时区、配置人数；`debugIdentity(email)` 返回按配置识别出的姓名和角色）、`WebApp.js`（`doGet` 先输出访问者邮箱、姓名、角色）；建版本、建网页应用部署；按第 3 节试运行 `ping`；第一次运行按第 4 节暂停请主人授权；Playwright 打开 `/exec` 截图。
  - 验证：
    - 静态检查通过。
    - `ping` 返回测试副本标题「[TEST] Ops Project List - Board 测试副本」、表格时区 America/Los_Angeles、脚本时区 Asia/Shanghai、25 人。
    - `screenshots/F1-webapp-hello-01.png` 显示 william.he@yamibuy.com、William He、管理员。
    - `/exec` 链接、部署 ID、脚本 ID、辅助表格 ID、选定的运行方式写进 FEAT-001 的 findings。

### P1（FEAT-002）

- [x] 5. 表格模型和变更日志。（§4「按表头名读写」、§5.1、§5.2、§11，R2、R3、R6、R8、R14、R20）
  - 做：
    - 表头去换行、合并空格后按别名匹配。A 列表头为空时按「编号」处理；Closed OP 的 `#` = 编号、`Product Manager` = Project Owner、`预计发布` = 预计发布时间。
    - 分区按 A 列标题识别；新增区表头行（A = `No.`）跳过；F 列「需求方」按 OP No. 读。
    - OP 号用不区分大小写的 `OP[\s_-]*\d+` 找出全部，找不到就是「无 OP 号」。
    - 按编号定位行，找到多行就报错。
    - `ChangeLog.js` 追加一行日志。
    - `debugSnapshot()` 返回每个分区的行范围、需求数、无 OP 号的编号、重复编号、无法识别的人名和日期。
  - 文件：`SheetModel.js`、`ChangeLog.js`、`Maintenance.js`、`Constants.js`。
  - 验证：静态检查通过；`debugSnapshot()` 返回 Adhoc 第 2 行、Developing 第 4 行、Waiting Pool 第 68 行、新增区第 98 行（表头第 99 行）；无 OP 号是 690、696、694、693、692、798；OP 号重复有 OP-31504（802、564）；357、393 不算需求。
- [x] 6. 自动编号。（D21、§10）
  - 做：计数器 = max（配置页计数器，OP List 最大编号，Closed OP 最大编号），每发一个号 +1 并写回配置页，用脚本锁；`assignMissingNumbers_()` 给有 Project Name、A 列为空的行编号并记日志；维护入口 `runNumberingNow`。
  - 文件：`Numbering.js`、`Config.js`、`Maintenance.js`。
  - 验证：运行 `runNumberingNow` 后读 OP List `A102:C104` 是 850、851、852（Tranship - QC 数量锁定、统一优化 picking OOS…、Gofo Onboard），配置页计数器 852，变更日志 3 行（来源写「维护」）。
- [x] 7. 排序和新增区移入 Developing。（D2、D3、§10，R3、R4）
  - 做：先把新增区里 Priority 是数字的行移到 Developing 末尾，再把 Developing 的需求按 Priority 从高到低排，没有 Priority 的放最后，同优先级按添加日期从早到晚；用 `moveRows` 移整行，保留格式和 OP 号链接；没有 Project Name 的行（357）留在区尾；Adhoc 不排。**第一次运行前**用 `copy_drive_file` 做第二次备份「[BACKUP P1前 …]」。
  - 文件：`Sorting.js`、`Maintenance.js`（`runSortNow`）。
  - 验证：在新增区准备一行 `[TEST] 新增区移入测试`，Priority 填 75，跑 `runNumberingNow` 给它编号；运行 `runSortNow`；读 OP List 的 Developing 区，D 列数字不递增、文字和空的在最后，`[TEST]` 行在 75 的位置，新增区不再有它；抽一行看 F 列链接还在；变更日志记了移动。
- [x] 8. 归档、移动 Hold、移回、批量处理终态。（D4、D5、D6、D20、§10，preflight 第 9、10 题，R1、R5、R17）
  - 做：
    - `archiveRow_`：按表头把 OP List 一行映射到 Closed OP 的 A–R，F 列用富文本保留链接，完成日期写中国时间当天，追加到数据列最后一个非空行的下一行，再删原行。
    - `moveToWaitingPool_`：移到 Waiting Pool 标题下第一行。
    - `moveBackToDevelopment_`：移到 Developing 末尾再排序（FEAT-004 接按钮）。
    - `runBatchTerminal(dryRun)`：列出或处理所有已是 6/7 的行，以及不在 Waiting Pool 的 9.Hold 行。
    - 全部加脚本锁、记日志。
  - 文件：`Archive.js`、`Maintenance.js`。
  - 验证：`runBatchTerminal(true)` 只列出 845、846、847、848（归档）和 499（移到 Waiting Pool），表格没有任何变化（改前改后读 OP List 一致）。真正执行放到 FEAT-004 的管理员按钮。
- [x] 9. 编辑触发器和每日任务。（§10、§14，R11、R19、R22）
  - 做：
    - `onSourceEdit(e)`：先按 R22 校验事件；只处理 OP List；新行填了 Project Name 且 A 为空 → 编号；Status 改成 6/7 → 归档；改成 9 → 移到 Waiting Pool（任何分区，包括 Adhoc）；改成 8 → 不动；每个改动记日志（来源 = 表格，操作人 = `e.user`）。
    - `dailyJob()` 先只做排序和补编号（FEAT-005 再加延期计算和 Adhoc 扫描）。
    - `installTriggers()` 先删本项目同名触发器再建：测试副本的 onEdit → `onSourceEdit`，每天中国时间 07:00 → `dailyJob`；ID 等于正式表就报错。
  - 文件：`Triggers.js`、`Maintenance.js`、`Constants.js`。
  - 验证（用 Playwright 在测试副本网页里改）：
    - 运行前读配置页计数器 N；在新增区末尾输入 `[TEST] 表格入口编号测试` → A 列出现 N+1。
    - 准备 `[TEST] 归档-完成`、`[TEST] 归档-取消` 两行，状态分别改成 6.已完成、7.已取消 → OP List 里消失，Closed OP 末尾出现，完成日期 = 当天，链接还在；透视表 Product Manager 的计数按新增的唯一 OP 号变化，7.已取消 不计入。
    - Developing 和 Adhoc 各一条 `[TEST]` 行改成 9.Hold → 出现在 Waiting Pool 标题下第一行。
    - 一条 `[TEST]` 行改成 8.已合并 → 位置不变。
    - 变更日志每次改动都有一行，来源 = 表格，记下操作人邮箱是否拿到（写进设计 §14 风险的验证结论）。
    - `listTriggers()` 或 `manage_script_trigger list` 显示两个触发器，都指向测试副本；`get_script_activity processes` 有 `onSourceEdit` 的执行记录。

### P2（FEAT-003）

- [x] 10. 看板数据服务。（§8.0、§6.1、§3.1、D10、D11、D17、D19、D22，Q3、Q4、Q8，R7–R10、R17、R20、R23）
  - 做：
    - 周期 = 本周二起 4 周（R10，周数读配置）；默认工作日周二到周六。
    - 默认推算：Tech Owner 按 `/` 拆，时间段取计划开始到有效 ETA；没有计划开始时按人天往前推算 ceil(人天 ÷ 人数) 个工作日；每人天数 = 人天 ÷ 人数。缺开始或结束按 Q3。
    - §8.0 五条显示规则（满足任一条），管理员「显示全部」。
    - Closed OP 按 R2 读成灰色项。
    - `apiGetBoardData` 返回访问者、周期、中国时间今天、需求、条块段、人员、基线、风险项（含 R23）、数据问题。角色解析按 R7、R8。
  - 文件：`WorkCalendar.js`、`Schedule.js`、`BoardData.js`、`Permissions.js`、`WebApp.js`、`Maintenance.js`（`debugBoardSummary`）。
  - 验证：`debugBoardSummary()` 输出每条显示规则命中的编号和 R23 命中的编号；对照从表格读出的数据手工核对，结果写进对照表 D17、D22 和「缺人天或缺计划开始」行。
- [x] 11. 看板外壳和时间轴。（§8.1、§8.5 筛选、D11、D13（默认隐藏周日周一）、D15、D18 显示、D19 表头说明，UI 偏好）
  - 做：
    - 页头：标题、「中国时间，周二至周六对应美国周一至周五」、访问者姓名和角色、刷新按钮、5 分钟自动刷新；标签页：时间轴、状态看板、风险清单、例会。
    - vis-timeline：所有日期按日历日期建本地 `Date(y, m-1, d)`，「今天」用服务端给的中国日期，不用浏览器时钟；`showCurrentTime: false`，用自定义时间线画「今天」：红色虚线，标签放在线的底部，不遮挡内容；当前周（周二到周六）表头高亮；未来 4 周计划窗口用浅色背景条标出。
    - 隐藏周日周一：`hiddenDates` 按可视范围逐周生成（不用 `repeat`），这样 FEAT-005 可以让有调休上班或加班的周日、周一不隐藏。
    - 两种分组：「按人」每人一条泳道，泳道里每个需求占一行（subgroup，`stackSubgroups: true`），需求名完整显示、不截断（文字可以伸出条块），悬停高亮这个需求的所有段；「按需求」每个需求一行（嵌套分组），左侧标签完整显示 OP 号、需求名、Project Owner、Tech Owner，下面展开每人的子行。泳道按 Q5 显示不计入产能的人。
    - 条块：颜色表示状态，1/2 虚线、3/4/5 实线、6/7/8 灰色；内容含 OP 号、需求名、Project Owner、投入天数或发布日期；确认截止画菱形，发布日期画旗标；Adhoc 红色标签并排在最前。
    - 导航：默认上一周 + 本周 + 未来 3 周；拖动空白处或 Shift + 滚轮左右滚动；Ctrl + 滚轮缩放；「2 周 / 4 周 / 8 周 / 季度」按钮；「上一周 / 今天 / 下一周」和选日期跳转；越界条块在边缘显示「◀ 11/10 起」「12/31 ▶」，点击跳到完整范围；左侧标签列固定；「显示全部日期」开关展开周日周一；分组、范围、筛选存 localStorage。
    - 筛选：Project Owner、Tech Owner、Function、业务需求或技术工作（Function = Tech）、Adhoc。
    - 视觉：参考 `board.html` 的配色和卡片风格，整洁、对齐、留白一致。
  - 文件：`index.html`、`css_main.html`、`js_api.html`、`js_state.html`、`js_timeline.html`、`js_main.html`、`WebApp.js`。
  - 验证：静态检查通过；推送后用 `/dev` 打开，`browser_console_messages` 没有报错；截图并逐张查看：`F3-timeline-by-person-01`、`F3-timeline-by-req-01`、`F3-zoom-2w-01`、`F3-zoom-8w-01`、`F3-zoom-quarter-01`、`F3-scroll-01`（Shift + 滚轮后）、`F3-scroll-edge-01`（越界标记可见）、`F3-show-all-dates-01`、`F3-filter-01`。每张确认：今天红色虚线、标签在底部、当前周表头高亮、需求名完整、Project Name / Project Owner / Tech Owner 都在。
- [x] 12. 状态看板、风险清单、例会视图、保存基线。（§8.2 只读部分、§8.3、§8.4、Q3、Q8，R9、R23）
  - 做：
    - 状态看板：每个状态一列（1–9，含 7.已取消），本 FEAT 只读。
    - 风险清单：确认逾期、开发逾期、没有 ETA、没有负责人、新需求未排优先级、排期明细超出发布日期、**缺人天或缺计划开始**（R23，每条写缺哪项、负载按推算计入还是未计入）、本周负载超过 100% 的人（FEAT-005 接数据），最后一组数据问题。
    - 例会视图：自上次基线以来完成了什么、哪些日期改了（旧值 → 新值、原因、谁改的，从基线和变更日志算）、新增了哪些需求，未来 4 周按人显示。
    - 管理员「保存基线」按钮写例会基线页。部署后按 Q8 保存一次初始基线。
  - 文件：`js_kanban.html`、`js_risk.html`、`js_meeting.html`、`Baseline.js`、`WebApp.js`。
  - 验证：截图 `F3-kanban-01`、`F3-risk-01`（能看到「缺人天或缺计划开始」一组）、`F3-meeting-01`，逐张查看；例会基线页行数 = OP List 需求数；建新版本并更新 `/exec` 部署，`/exec` 能打开。

### P3（FEAT-004）

- [x] 13. 权限矩阵和写接口。（§9、D9、§11、D2，Q2，R6、R7、R15、R16、R22）
  - 做：
    - 服务端每个写接口先查权限：技术组和管理员可改状态、计划开始、ETA、排期明细、负责人；确认截止技术组和管理员都能改，业务只能改 Project Owner 是自己的需求；延期标注、工作日历、配置只有管理员；手动排序、保存基线、批量处理终态、移回 Developing 只有管理员。
    - 写入时带打开看板时读到的旧值，和单元格当前值不同就拒绝，返回「此需求已被他人修改，已刷新」和最新数据。
    - 改发布日期按 Q2 选列。
    - 每次看板写入后跑一次排序（顺序没变就不移动）。日志来源 = 看板。
  - 文件：`Permissions.js`、`WriteApi.js`、`WebApp.js`、`js_api.html`。
  - 验证：见第 16 项。
- [x] 14. 排期明细编辑。（§6、§5.1、D7、D14）
  - 做：
    - 保存时整组替换这个编号的明细行（带明细的版本号做冲突检查）。
    - 同步 OP List：人天 = 明细天数之和，Tech Owner = 明细人员按天数从多到少用 `/` 连接（R8），计划开始 = 最早开始日，三格加批注「由看板维护（排期明细）」；明细结束晚于发布日期时提示。
    - 前端：详情抽屉里「添加人员」「拆分时间段」「平均分配」，第一次修改把默认推算转成明细行；按人泳道上拖动改开始结束、拖到别人泳道换人、点击改投入天数；William 可以给任何需求加自己的明细。
  - 文件：`ScheduleWrite.js`、`js_dialogs.html`、`js_timeline.html`。
  - 验证：对 `[TEST] 多人排期测试` 按设计 §6.2 设三人：A 两周 10 天、B 后一周 5 天、C 后一周的周二到周四 3 天 → 读 OP List：人天 18、Tech Owner = A/B/C、计划开始 = W1 周二，有批注；排期明细页 3 行；拖动 C 的段到下一周 → 明细行日期变了、日志有记录；截图 `F4-details-01`、`F4-drag-01`。
- [x] 15. 新增工作和双向同步。（§8.5、D16、D21、D14）
  - 做：管理员和技术组可用的新增表单（Function、Project Name、Priority、Project Owner、OP No.、Status、Tech Owner、人天、确认截止、计划开始、预计发布、放入哪个区：Adhoc / Developing / 新增区，默认有 Priority 进 Developing、没有进新增区）；写入 OP List，编号用同一个计数器，添加日期 = 中国时间当天，进 Developing 的马上排一次。
  - 文件：`WriteApi.js`、`js_dialogs.html`。
  - 验证：看板新增 `[TEST] 看板入口新增`（Priority 77，进 Developing）→ 读 OP List：编号 = 计数器 + 1，位置在 77 的排序位置，添加日期正确；表格入口：Playwright 在表格新增区加一行 `[TEST] 表格入口同步`，确认截止填本周期内的日期 → 看板点刷新后出现；截图 `F4-add-01`、`F4-sheet-sync-01`。
- [x] 16. 拖动改状态、确认截止、冲突、三种角色、管理员按钮。（§8.2、§9、§11、D4、D6、D9、D20，Q7，R7、R22）
  - 做：状态看板用 SortableJS 拖卡片（技术组和管理员）：拖进 6.已完成、7.已取消先弹确认再归档，拖进 9.Hold 移到 Waiting Pool，其他状态直接写；详情里改确认截止；管理员按钮：手动排序、批量处理终态（先预览清单再确认）、Waiting Pool 需求「移回 Developing」。
  - 文件：`js_kanban.html`、`js_dialogs.html`、`WriteApi.js`。
  - 验证：
    - 拖 `[TEST]` 卡片到 6.已完成 → 确认 → Closed OP 末尾出现；拖到 9.Hold → Waiting Pool 第一行。
    - 冲突：看板打开后用 MCP 改某行的预计发布时间，再在看板上改同一格 → 提示「此需求已被他人修改，已刷新」，表格值没被覆盖，截图 `F4-conflict-01`。
    - 三种角色：用 MCP 把配置页里 William 的角色临时改成「技术」再改成「业务」，各刷新一次截图（`F4-role-tech-01`、`F4-role-biz-01`）；在页面里用 `google.script.run` 直接调用越权的写接口和维护函数，返回「无权限」；业务改自己需求（`[TEST]` 行，Project Owner = William）的确认截止成功、改别人的失败；最后用 MCP 改回管理员。
    - 域名：`debugIdentity('perry.wang@yami.com')` → Perry Wang、技术；`debugIdentity('perry.wang@yamibuy.com')` → Perry Wang、技术；`debugIdentity('perry.wang@gmail.com')` → 无权限；`debugIdentity('someone@yamibuy.com')`（不在配置页）→ 只读。对照表写「主人确认 @yami.com 账号可识别」，不联系 Perry。
    - 管理员按钮：批量处理终态实际执行 → 845、846、847、848 进 Closed OP，499 进 Waiting Pool；手动排序；「移回 Developing」把 `[TEST]` Waiting Pool 行移回并排序。
    - 每项都有变更日志行，来源 = 看板。

### P4（FEAT-005）

- [x] 17. 工作日历管理。（§7、D13，R10、R12）
  - 做：读写工作日历页；管理员在时间轴日期表头右键，或点「日历」按钮，选类型（放假、调休上班、加班、请假、待定）、人员（留空 = 全员）、日期或一段日期、备注；放假日灰色斜纹；有调休上班或加班的周日、周一单独显示一列并换底色（从第 11 项逐周生成的 `hiddenDates` 里去掉）；待定日表头显示「?」，计算仍按默认；每人可用天数 = 当周工作日 + 加班 − 放假 − 请假。预置一条 2027-01-01 待定「等 HR 通知」（12/25 是周五，本来就上班，不用加）。
  - 文件：`WorkCalendar.js`、`js_admin.html`、`js_timeline.html`、`WebApp.js`。
  - 验证：分别加一段放假、一个调休上班的周日、某人一个加班的周一、某人一天请假、一个待定日 → 工作日历页有这些行；截图 `F5-calendar-01`、`F5-calendar-02` 显示斜纹、单独列、「?」；`debugLoad()` 显示相关人员当周可用天数相应增减。
- [x] 18. 产能负载和 20% 预留。（§3.3、D8、D14，Q3、Q4、Q5）
  - 做：每人每周负载 = 当周排期（明细或默认推算，按工作日平均分布）÷ 可用天数；80% 以下正常，80%–100% 黄色，超过 100% 红色；Adhoc 需求的天数先算进预留（可用天数 × 配置比例）；预留用完、而且总量超过可用天数时，按 Priority 从低到高列出会被往后挤的已排需求；泳道头显示可视范围内每周的百分比；按 Q5 显示不计入产能的人；团队汇总按 Q5 分「固定产能」「临时投入」。风险清单接上「本周负载超过 100% 的人」。
  - 文件：`Load.js`、`BoardData.js`、`js_timeline.html`、`js_risk.html`。
  - 验证：用 `[TEST]` 需求造出一人 90%（黄）、一人 120%（红）、一人 Adhoc 超出预留并挤出一条低优先级需求、James 有一段排期（泳道出现、显示百分比、进「临时投入」）；`debugLoad()` 的数字和手算一致（写进对照表）；截图 `F5-load-01`、`F5-squeeze-01`。
- [x] 19. 延期计算和管理员修改。（§3.2、D12，Q2，R12、R13）
  - 做：`dailyJob` 加延期计算：状态 1/2 且确认截止已过 → 应顺延 X 个工作日，按差额把有效 ETA 写进更新发布时间（O 列），有明细的明细一起移；状态变成 3 以后停止，最终顺延天数记日志；状态 3/4/5 且过了有效 ETA → 标红「开发逾期 X 个工作日」，不改日期；管理员对话框改归属（业务侧、技术侧、外部依赖、不算延期）和顺延天数，原因必填，写延期标注页和日志，看板显示「已人工调整」，悬停看原因。
  - 文件：`Delay.js`、`Triggers.js`、`js_admin.html`、`js_timeline.html`、`js_risk.html`。
  - 验证：`[TEST] 确认逾期` 状态 2、确认截止设为几个工作日前、预计发布 12/10、带一行明细 → `runDailyJobNow` → O 列 = 12/10 顺延 X 个工作日，明细同样移动；再运行一次不重复叠加；改成 3 后运行 → 不再变化，日志有最终天数；管理员把顺延改成 1 天、归属「外部依赖」、填原因 → O 列重算，延期标注页一行，截图 `F5-delay-override-01`；`[TEST] 开发逾期` 状态 4、ETA 已过 → 标红，O 列不变。
- [x] 20. 铃铛提醒。（§8.6、D18、D20，R18）
  - 做：只有管理员看到铃铛和数量；Adhoc 新编号：`onSourceEdit` 实时生成，`dailyJob` 每天和上次记录的 Adhoc 编号对比兜底；Waiting Pool 里状态不是 9.Hold、计划日期和周期有重叠 → 提醒，可一键「移回 Developing」；没排进周期的不提醒；「已处理」写提醒页。
  - 文件：`Reminders.js`、`Triggers.js`、`js_admin.html`。
  - 验证：Playwright 在 Adhoc 区新增 `[TEST] Adhoc 实时` → 铃铛 +1；用 MCP 在 Adhoc 加 `[TEST] Adhoc 兜底`（不触发 onEdit）→ `runDailyJobNow` → 铃铛 +1；Waiting Pool 的 `[TEST]` 行改成 2.待确认并给周期内日期 → 提醒出现，点「移回」后进 Developing；Waiting Pool 另一条改成 2.待确认但日期在周期外 → 不提醒；标记已处理后数量减少；截图 `F5-bell-01`。
- [x] 21. 汇总邮件和频率设置。（D23、§8.6，R15）
  - 做：管理员设置面板：关闭 / 每天 / 每周、星期、整点（中国时间），保存到配置页参数块并记日志，立即生效；`installTriggers()` 加每小时运行的 `digestTick`，按配置判断要不要发，同一时段只发一次；邮件内容：未处理提醒、确认逾期、开发逾期、未来一周发布、本周负载超过 100% 的人、看板链接，没有内容时只写「本期无待处理事项」；收件人 = 配置页管理员，再经白名单过滤，只能是 william.he@yamibuy.com。
  - 文件：`Mail.js`、`Triggers.js`、`js_admin.html`、`Maintenance.js`。
  - 验证：开始做第 21 项时先把频率设成每天、发送时间 = 当前中国时间的下一个整点，然后做其他检查；整点过后 70 分钟内用 `search_gmail_messages` 查到这封邮件，记下主题、时间、message id；查不到再在配置的整点内手动运行 `digestTick` 补证，并在对照表注明；`get_script_activity` 显示 `digestTick` 每小时运行；设成「关闭」后下一个整点不发；最后改回每周、周二、9 点；截图 `F5-settings-01`。

### 收尾（修复 + 审查循环）

- 全部静态检查；推送；建版本并更新 `/exec` 部署；用 `/exec` 重新截一套各视图截图并逐张查看；补齐对照表的每一行；列出所有 `[TEST]` 测试行；写清剩下要主人做的事（P5：备份正式表、改数据源 ID、去掉正式表拦截和邮件白名单、在正式表上做 P0 的同类修正、观察一个例会周期）。

## Digest

本节是给后续步骤的速查。下面每一条都是本步骤实际读到或跑过的。

### 测试副本 `1Twq8bEj46pY0LqWy3HmPQ868D1vgE9GoLUFlN8TUlM4`（11/30 读取）

- 标题「[TEST] Ops Project List - Board 测试副本」，46 页，locale en，表格时区 America/Los_Angeles。
- `OP List`（gid 337640691）：337 行 × 28 列，冻结 1 行。
  - 第 1 行：A1 = 两个空格；B–P = Function、Project Name、`Priority \n(100 MAX)`、Project Owner、`OP No.\n(加链接)`、Status、添加日期、BSA期望、10/13 Exp、Tech Owner、人天、确认截止时间、预计发布时间、更新发布时间、Comment；Q1 = `New No.  →→→`；R1 = `=max(A:A)+1`（值 850）；S1 = 需求分析流程文字。
  - 分区标题：A2 Adhoc（红底，合并 A:P）、A4 Developing（蓝底，合并 A:P）、A68 Waiting Pool、A98 新增/未排优先级；第 99 行是新增区表头（No.、…、需求方、…、工时、、预计发布…）；数据到第 105 行。第 3 行空，第 67 行只有 357，第 97 行只有 393。
  - G 列数据验证（ONE_OF_LIST，strict）：1.需求中、2.待确认、3.待开发、4.开发中、5.测试中、6.已完成、7.已取消、8.已合并、9.Hold。
  - F 列单元格带 OpenProject 链接（例如 F5 → `https://openproject.yamibuy.net/projects/tech-team/work_packages/36441/activity`），归档和移动时要保留。
  - 条件格式只有一条：I1:O1、I98:O98 含「否」时变色。
  - 更新发布时间（O 列）目前全空；人天（L 列）全是数字或空。
  - 第 102 行 840「Tranship - QC 数量锁定」；第 103、104 行 A 列为空；第 105 行 849。
- `Closed OP`（gid 2090530310）：738 行 × 46 列，冻结 1 行。
  - A1–M1：`#`、Function、Project Name、`Priority \n(100 MAX)`、Product Manager、OP No.、Status、添加日期、BSA期望、Tech Owner、人天、预计发布、Comment。
  - 透视表两个：O2（行 = Product Manager，值 = COUNTUNIQUE of OP No.，筛选 Status ∈ {5.已完成, 6.已完成}，数据源 startColumnIndex 0 – endColumnIndex 13，即 A:M 整列），输出到 P34，合计 435；R2（行 = Function，其余相同），输出到 S22，合计 435。
  - 第 2–394 行 N 列以后没有数据。第 399–435 行约 30 行 M = 日期、N = 备注（例如第 399 行 671：L = 8/28/2026、M = 9/1/2026、N = 「下周发个版本…」）；第 437–476 行按 OP List 列序（J = 10/13 Exp、K = Tech Owner、L = 人天、M = 确认截止、N = 预计发布，个别行 O、P 有备注或日期，例如第 438 行 O = 「功能已经上线」、第 474 行 P = 「已完成」、第 466 行 M = 「？？？」）；第 477 行起 A–N 为空。
  - 第 348、349 行 A = 6649、6648。

### 工具和环境

- Apps Script API：`get_script_project get` 对「PD Project Dashboard」（`1T__5Fh_EXh6qlZsos_48W78pkuaIPQAiaY4_k5I_S8w6O_At8IWFd_SC`）成功，前两次返回 503。这个项目是主人的身份测试页，manifest 为 `webapp: {executeAs: USER_DEPLOYING, access: DOMAIN}`，不要动它。
- MCP 工具语义（已读 schema）：`manage_script_project` 只有 create / delete；`manage_script_content update` 默认 merge；`manage_script_version create`；`manage_deployment create / update(deployment_id, version_number) / delete`；`list_script_deployments`；`run_script_function`（需要 API Executable 部署，`dev_mode` 跑最新代码）；`manage_script_trigger list / delete`（也走 Execution API）；`get_script_activity processes / metrics`。
- 本机：node v24.7.0（`node --check` 拒绝 `.gs` 扩展名，`.js` 可以）、python 3.13.7。第 3 节两条静态检查命令已在临时目录跑通。
- 没有可用的单元测试框架；工作区规则禁止新建测试目录和文件，所以验证靠静态检查、维护函数的返回值、测试副本读数、变更日志和截图。
- `d:/code/kiroWP` 不是 git 仓库，不建 worktree，不提交。
- 本机时区 UTC-5；中国时间可以用 `[System.TimeZoneInfo]::ConvertTimeBySystemTimeZoneId([DateTime]::UtcNow, 'China Standard Time')` 取。
