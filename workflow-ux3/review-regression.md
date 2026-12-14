# ux3 独立审查：功能回归与数据安全（第 1 轮）

- 审查人：Kiro（独立审查，只读），作者署名 William.He
- 材料：`src-v18-backup` → `src` 的 diff（36 个文件，+2966/−156）、plan.md（定稿）、impl-log.md、test-report.md（r1，48 张截图，抽看 ux3-24、ux3-28）、setup.md、设计文档、`verification/decision-traceability.md`。没有重跑测试，没有打开 /exec，没有读写表格。
- 结论：**不通过**。没有发现会破坏数据或越权的代码缺陷，但有 2 项需要修改（N1、N2）。

## 已核对、没有问题的部分

| 项 | 依据 |
|---|---|
| 新写接口在服务端校验管理员 | `apiSavePeople`、`apiSaveViewSettings`、`apiGetSettings` 第一步 `requireAction_(EDIT_CONFIG)`；`apiSaveArchived`、`apiReopenArchived` 分别校验 `EDIT_ARCHIVED`、`REOPEN_ARCHIVED`。这两个新动作只在 `ADMIN_ACTIONS` 里（由 `ACTIONS` 推出），`TECH_ACTIONS`、`BIZ_ACTIONS` 是显式列表，不含新动作。`runApi_` 默认用 `resolveVisitor_` 现读配置页（R22）。测试 T9 用技术角色直接调用 5 个接口，都返回 FORBIDDEN。 |
| 最后一个管理员、自降级、自删、改自己邮箱前缀 | `PeopleAdmin.js` `validatePeopleInvariants_`（服务端），前端 `checkPeopleRows` 同样检查。T2 用 `google.script.run` 构造请求绕过前端，服务端都拒绝。 |
| 邮箱两个域名 | `normalizePersonRow_`：`PEOPLE_EMAIL_PATTERN` 加 `ALLOWED_EMAIL_DOMAINS = ['yamibuy.com','yami.com']`；gmail、yami.com.cn 被拒。 |
| 人员表冲突、写入范围 | 版本号是人员行的 MD5，不一致时抛 CONFLICT 并带最新内容；`writePeopleTable_` 只写 A–H，参数块 I:J 不动；H1 被占用时报表结构错误。 |
| 改归档行 | 只认完成日期有值的行，同编号多行拒绝，旧值逐项比对后才写（一项冲突就全部不写），完成日期必填，有排期明细时拒绝改 Tech Owner，写日志。T7 冲突提示与读回一致。 |
| 重新打开 | 状态和完成日期与看板所见不一致时按冲突拒绝；OP List 已有同编号时拒绝；先复制富文本再 `deleteCells`，宽度是 Closed OP 已识别表头的最大列（A–R），不碰 T、W 透视表；记 3 条日志后 `sortDevelopment_`。T7：透视表 441 → 442 → 441，Closed OP 回到 484 行。 |
| 「全组」 | `resolveLanes_` 先认人名、认不出再认组名，组员各成一条 `lane:person:` 泳道，`buildDefaultPlan_` 按泳道数平分；`Load.js`、`weekStartOf`、`weekStartIso_` 未改，R10 与产能口径不变。截图 ux3-28：691 在 Chris Li 11/10 周计 5 天。日历和排期明细的 `normalizePersons_` 不传 `allowGroups`，不接受组名。 |
| 周分隔线只改显示 | `js_week_grid.html`、`js_header_mark.html` 不调用 `setWindow`，也不改统计函数；周卡片改为「12/8–12/12（周二–周六）」（A1）。 |
| B5 | `addFormProblem` 只查名称；Function 为空时只显示提示；服务端 `normalizeNewItem_` 本来就不要求 Function。T8 提交成功。 |
| 敏感数据 | `adminSettings`（含邮箱、收件人）由 `personalizeBoard_` 对非管理员删除；`doGet` 和 `apiGetBoardData` 都走 `personalizeBoard_`。`groups` 只含姓名。 |
| 已有功能 | 拖动 100 ms 内落位、撤销、信息栏保存、最大化、技术和业务角色、快照刷新、日历、邮件设置页都有 T9 和 T1–T6 的证据；`Mail.js` 只是把 `apiGetSettings` 移到 `SettingsPanel.js`，邮件发送路径没改。 |
| 清理与基线 | 第 4.2 节：OP List 92 条并与备份逐行比对 A–F，Closed OP 483 行，两个透视表 441 且逐项一致，配置 A–G 与备份逐格一致，日历、提醒、延期、基线读回一致；保留项（分组、两行显示参数、计数器 860、5 行分组日志）都属于 plan 规定的正式配置。801 排期明细在 setup 之后、测试之前被改（12-08 17:50:21），报告已如实写出并请主人确认。 |
| 部署与正式表 | 「PD 看板 应用」仍是 v1；正式表没有读写；测试副本、辅助表格有备份 ID。 |
| 工作区规则 | 最长文件 `js_timeline.html` 752 行；粗查没有超过 100 行的函数；除 `appsscript.json` 外每个文件都有 `@author William.He`；新常量都在 `ConstantsUx3.js`、`ConstantsUiUx3.js`；没有发现密钥。 |
| 决策变更 | R32 改写 §8.1、U9 选 A1、例会回顾单独设置，都有主人答复原文（plan 1.3）；U11 是主人原话要求。没有发现未经答复就改变 D1–D23、Q1–Q8、R1–R26、U1–U7 的改动。 |

## 需要修改

### N1 开工核对没有按计划做完，线上 HEAD 可能被覆盖（impl-log.md「第 0 步」）
- plan 第 4 节第 0 步要求逐字比对 25 个线上文件，有差异就停下用 warning 问主人。实现只比对了 `js_api`，其余 24 个没比对就用 `merge: true` 推送了本地全文。
- 理由写的是「项目修改时间 2026-12-08T09:49Z，和 v18 部署时间吻合」，这句不成立：setup.md 记的 v18 是 2026-12-03T00:10Z，并且当时（12-08 17:41）已看到 Modified = 2026-12-08T06:18Z。也就是说，v18 之后线上 HEAD 在 12-08 被改过两次（中国时间 14:18 和 17:49），都没有建版本。17:49 和 801 排期明细被改的 17:50:21 几乎同时。
- 后果：如果这两次是主人或上一个 workflow 在编辑器里的改动，推送后已经丢失，v19–v21 也不包含它们。
- 处理：在 impl-log 里改正这句说明；在汇总步骤用 warning 问主人：12-08 14:18、17:49 是否在 Apps Script 里改过代码、17:50 是否改过 801。主人确认没有，这项就关闭；如果有，按主人提供的内容补回后重新建版本。

### N2 对照表第 9 节的证据指向错了测试项（verification/decision-traceability.md 第 170、173、179、180 行）
- test-report 里 T5 是表头标记、T6 是显示范围。对照表把 D27、R31、R32 写成「test-report T5」，把 U10 写成「T6」，正好反了。
- 后果：按对照表去找证据会找到别的测试项，主人核对决策落地时会困惑。
- 处理：D27 改成「T6、T8」，U10 改成「T5」，R31、R32 改成「T6」。

## 建议（不阻塞）
- S1 状态看板拖卡片（UX3-6，`js_kanban.html` `onCardDropped`）改了本地先重画的流程，代码读下来正确，但本轮没有实测。下一轮回归里拖一次 [TEST] 卡片，包括保存失败退回。
- S2 拖动保存只有 1 个样本（10.3 s），上轮中位约 6.3 s。保存路径代码没改，大概率是网络波动；下一轮多测几次再下结论。
- S3 `notifyConflict` 在后台刷新失败时也会提示「已刷新」（`refreshQuietly` 内部吞掉了错误）。可以按刷新结果决定提示文字。
- S4 13:38:43 不明的「手动排序」：代码里只有页头按钮会调 `apiSortNow`，应是测试脚本误点；数据没有变化，日志行已删。下一轮可以在脚本里避开页头按钮的坐标。
