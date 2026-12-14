# 任务：把正式表的最新数据导入测试副本，供主人今天开会使用

时间要求：主人大约 2 小时后要用正式数据开会，本任务要在 70 分钟内完成。来不及做完的项写进报告，不要拖延时间。

## 背景
- 「Ops × Tech 项目看板」是一个 Apps Script 网页应用。项目是「PD Project Dashboard」`1T__5Fh_EXh6qlZsos_48W78pkuaIPQAiaY4_k5I_S8w6O_At8IWFd_SC`，测试部署「Ops Board 测试」当前是版本 17，/exec 地址为 https://script.google.com/a/macros/yamibuy.com/s/AKfycbxedk4Dl0KtwjfggtngjBr1E7lhkPPLC6-cpOYitJoMGZID91yxJtu8vuk_olkuAiKV-A/exec 。
- 看板连接的数据源是**测试副本** `1Twq8bEj46pY0LqWy3HmPQ868D1vgE9GoLUFlN8TUlM4`。辅助表格是 `1j2wSJ-TrIAzYgP4TG2TPue6zvESc2e0wpDuf1yOIPaU`，里面有配置、排期明细、工作日历、变更日志、延期标注、例会基线、提醒。
- **正式表** `1HrfnB-x6LtCPKlCRDkbl4qqhiawRpHg74E4e80r6SDo` 由 Kyle 所有，业务同事每天都在用。
- 主人的决定（2026-12-02）：
  - 今天先不接正式表，看板继续用副本。
  - 把正式表 OP List、Closed OP 两页的最新数据写进副本。
  - 副本只保留 OP List 和 Closed OP 两个页签，其他页签（包括隐藏的）和不用的内容全部删掉。
- 看板代码按**表头名**读取列，并且依赖副本当前的结构：
  - OP List 在「确认截止时间」和「预计发布时间」之间多了「计划开始」列，R1 的 `=max(A:A)+1` 公式已删除。
  - OP List 的分区标题行在 A 列，依次为 Adhoc、Developing、Waiting Pool、新增/未排优先级。新增区有一行自己的表头。
  - Closed OP 在 Comment 后面多了 5 列：完成日期、确认截止时间、计划开始、更新发布时间、10/13 Exp。两个透视表已移到 T2、W2。
  - Function（B 列）、Status 有数据验证下拉，新增表单的下拉选项从这里读。
  - OP No. 列的超链接要保留，看板会读富文本里的链接。
  - 详细结构见 `d:\code\kiroWP\docs\active\ops-op-board\workflow\plan.md` 第 1 节和 FEAT-001 的记录 `workflow\features\task-ops-op-board\features\FEAT-001.json`。读不清楚时，以副本现在的实际结构为准。

## 正式表只读
- 只能读取正式表，可以用 google-sheets 的读取工具，也可以把正式表的页签 `copyTo` 到副本。不能对正式表做任何修改：不能改单元格、格式、页签、名称、共享设置，也不能给它装触发器。
- 看板代码里有正式表的写入拦截（Guard.js）。如果需要临时写一个导入函数，导入完必须删掉，不要留在项目里，也不要放宽拦截。

## 步骤
1. **备份**：用 `copy_drive_file` 复制当前副本，命名为「[BACKUP 导入前 2026-12-02] [TEST] Ops Project List」。辅助表格也同样备份一份。记下两个备份的 ID。
2. **导入 OP List 和 Closed OP**：结果要满足下面三条，具体做法由你选，比如 `copyTo` 后调整结构，或者按列名写值：
   - 数据、分区标题行、行底色、合并单元格、数据验证、OP No. 超链接和正式表一致。
   - 列结构和看板的要求一致：表头和列顺序和副本现在一样，包括「计划开始」列和 Closed OP 新加的 5 列。正式表没有的列留空。
   - 页签名称不变，还是 `OP List` 和 `Closed OP`。
   如果用新页签替换旧页签，要确认看板的触发器和读取不依赖页签 gid。
3. **在新数据上重做数据修正**：只改副本，修正内容和上次一样，见 preflight.md 第 11 题和 FEAT-001 的记录。正式数据和当时不一样的，以实际数据为准。修正后列出改了哪些地方。
   - OP List 里 Project Owner 写成「Chirs」的行，改成「Chris Li」。
   - Closed OP 的 6649、6648 改成 649、648。改之前先确认 649、648 没有被占用。
   - OP List 里编号重复的行（上次是 840）：「PD 慢SQL优化」保留原编号，其他重复的行清空 A 列，由计数器重新编号。
   - Closed OP 里列错位的行，第 437–476 行和第 399–435 行，按 Closed OP 的列顺序改回来。
   - Closed OP 的两个透视表要保留，并能正常统计。改前改后比较合计数，写进报告。
4. **删除不用的内容**：
   - 副本里除了 OP List、Closed OP 以外的页签（包括隐藏的）全部删掉。
   - OP List、Closed OP 里隐藏的行或列：看板不读取、也不是正式表数据的可以删，比如空列、辅助列。属于正式表数据的保留，比如「10/13 Exp」这类数据列和透视表。删了哪些、保留了哪些，在报告里列清楚。
   - 数据里的 [TEST] 测试行要清理掉。导入后理论上已经没有，再检查一遍。
5. **清理辅助表格里的测试数据**：
   - 排期明细、延期标注、提醒、变更日志里，测试编号和测试过程留下的记录全部清掉，比如 [TEST] 需求、编号 850 以上的测试行。拿不准是不是测试数据的，列给主人确认，不要删。
   - 工作日历只保留主人确认过的真实条目：12/25 照常上班、1/1 待定。测试时加的放假、调休、加班、请假（例如 12/7 Perry 加班、12/9 Luke 请假）都删掉。
   - 配置页的人员名单和参数保持不变。确认 William 的角色是管理员；邮件设置是每周、周二、9 点。
6. **重建状态**：
   - 编号计数器按 OP List 和 Closed OP 里的最大编号重算。
   - 补上 OP List 中没有编号的行。新增区、Adhoc 里有 Project Name 但没有编号的行，由计数器编号。
   - 用看板「手动排序」的同一个函数排一次 Developing。
   - 重建看板快照。
   - 保存一次例会基线，作为今天开会的起点。
   - 确认 5 个触发器还在，并且指向副本；生产触发器数量为 0。
7. **验收**：在主人的 Chrome（Playwright CDP `localhost:9222`，已登录 Google）里打开 /exec，以管理员身份看：
   - 时间轴、状态看板、风险清单、例会四个视图都显示正式数据，没有 [TEST]。
   - 需求数量和正式表 OP List 相符，抽查 5 条需求的状态、负责人、日期和正式表一致。
   - 新增表单的 Function 下拉有选项。
   - 打开耗时符合预期，有快照时约 3 秒。

   截图逐张打开查看。用完 Playwright 开的标签页要关掉。

## 环境和约束
- Google 账号 `william.he@yamibuy.com`。google_workspace 的授权如果过期，或者 Chrome 被退出 Google 登录，用 warning 暂停，并写清楚主人要点哪里。
- 不要给任何人发邮件。
- 含中文的文件只能用 `fs_write` / `str_replace` 写。`d:\code\kiroWP` 不是 git 仓库，不需要提交。
- 看板体验升级 workflow（wf_4264c845c0ccaca4）的走查步骤正在收尾，它会在 `d:\code\kiroWP\docs\active\ops-op-board\ux-test\ux-retest-report.md` 末尾写一行「测试副本已不再使用」。
  - 备份、读取正式表、准备导入方案这些不改副本的事可以马上开始做。
  - 开始修改副本或辅助表格之前，必须先确认这一行已经写上。没写上就每 2 分钟查一次，最多等 15 分钟；超时就用 warning 暂停。
  - 这一行写上之后，走查不会再操作副本，后面的审查只读文档。

## 产出
报告写到 `d:\code\kiroWP\docs\active\ops-op-board\data-import\import-report.md`，内容包括：
- 备份的 ID
- 导入方式
- 每页的行数，以及和正式表的对比
- 数据修正清单
- 删除了什么、保留了什么
- 辅助表格清理了什么
- 计数器的值
- 基线
- 触发器
- 验收截图路径
- 需要主人确认的事项
