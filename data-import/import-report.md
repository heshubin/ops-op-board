# 正式数据导入测试副本：执行报告（2026-12-02）

- 执行时间：18:18 开始，18:48 完成（美西时间。中国时间已是 12/3）。18:18–18:33 等走查写完成标记，15 分钟后超时暂停。18:34 编排会话确认「可以改副本」，随后开始修改副本。
- 测试副本：`1Twq8bEj46pY0LqWy3HmPQ868D1vgE9GoLUFlN8TUlM4`。辅助表格：`1j2wSJ-TrIAzYgP4TG2TPue6zvESc2e0wpDuf1yOIPaU`。
- 正式表 `1HrfnB-x6LtCPKlCRDkbl4qqhiawRpHg74E4e80r6SDo` 只读：对它只做了读取和页签 copyTo。导入后又读了一次，页签清单（46 个）和 OP List 内容都和导入前一样。没有装触发器，也没有改任何代码。

## 1. 备份

| 备份 | ID |
|---|---|
| [BACKUP 导入前 2026-12-02] [TEST] Ops Project List | `1pNUYQnhk-uch_756dmC0I10bXypuuxv-fwi7ndjvm-w` |
| [BACKUP 导入前 2026-12-02] Ops Board 数据（测试） | `1iBDlR0BxT-XvLBjdZ1pSjnTrHemOEeXGhpGnxnTN5XM` |

两份都是在主人 Chrome 里用「/copy → 制作副本」复制的，放在 Drive 根目录。当前环境没有 `copy_drive_file` 工具。

## 2. 导入方式

1. 用 google-sheets `copy_sheet`（Sheets API `copyTo`）把正式表的 OP List、Closed OP 复制进副本，临时命名为「OP List NEW」「Closed OP NEW」。复制会带上值、行底色、合并单元格、数据验证、条件格式、OP No. 超链接和透视表。
2. 按看板要求调整列结构：
   - OP List：在 M（确认截止时间）右边插入一列，N1 填「计划开始」。清空 R1「New No. →→→」和 S1 的 `=max(A:A)+1`；T1 的流程文字保留。分区标题行的合并区域自动从 A:P 扩到 A:Q。新增区那行表头的「计划开始」格留空。
   - Closed OP：在 M（Comment）右边插入 5 列，N1–R1 依次填完成日期、确认截止时间、计划开始、更新发布时间、10/13 Exp。两个透视表随之移到 T2、W2。
3. 删除副本原有的 46 个页签（包括旧的 OP List、Closed OP），再把新页签改名为 `OP List`、`Closed OP`，放在第 1、2 位。
4. 页签 gid 变了（OP List 434440337，Closed OP 523340138）。代码只按页签名读取，没有用 `getSheetId` 或 gid；触发器绑定在表格上，不绑定页签。所以换页签不影响看板和触发器，导入后 `listTriggers` 和看板读取都正常。
5. 两页的表头和副本原来的结构逐列一致（见 `get_multiple_spreadsheet_summary` 输出）。
6. OP List 复制过来时没有带上基本筛选，已按正式表补上，范围 A4:Q98（正式表是 A4:P97，加上「计划开始」一列，并包含新增的第 98 行）。

## 3. 行数和正式表对比

| 页 | 副本 | 正式表 | 说明 |
|---|---|---|---|
| OP List 需求数 | 91（Developing 56、Waiting Pool 28、新增区 7、Adhoc 0） | 91 | 正式表在 18:22 第一次读取后，又新增了一行「Support Hank 追单项目」（第 98 行），复制时已经包含 |
| Closed OP 数据行 | 482（最后一行是第 483 行） | 482 | 透视表合计：Product Manager 440、Function 440，改前改后都是 440 |

抽查 6 条需求，状态、负责人、日期都和正式表一致：

| 编号 | 状态 | Tech Owner | 日期 |
|---|---|---|---|
| 688 | 4.开发中 | James | 预计发布 12/1 |
| 801 | 4.开发中 | Jun | 确认截止 11/24，预计发布 12/9，人天 10 |
| 687 | 4.开发中 | Nikki | 预计发布 12/10，人天 12 |
| 843 | 4.开发中 | Luke | 预计发布 12/1，人天 5 |
| 841 | 4.开发中 | Perry | 预计发布 12/3，人天 6 |
| 840 | 5.测试中 | Chris | 预计发布 12/3，人天 4 |

## 4. 数据修正清单（只改副本）

OP List：
- 第 51 行（798 NJ/LA TS/CD Cross Dock）Project Owner「Chirs」改成「Chris Li」。OP List 只有这一处。Closed OP 里也有「Chirs」（透视表里 2 条），按上次的做法没有改。
- 编号 840 重复：第 12 行「PD 慢SQL优化」保留 840；第 94 行「Tranship - QC 数量锁定」清空 A 列，由计数器重新编号为 851。改完后 `debugSnapshot` 显示没有重复编号。

Closed OP：
- A348 从 6649 改成 649，A349 从 6648 改成 648。改之前确认过，Closed OP 和 OP List 里都没有 649、648。
- 第 399–435 行：M 列（Comment）里是日期的，移到 Q（更新发布时间）；S 列（原 N 列）的备注移回 M。第 413 行 M 是文字「New Add ON」，保持不动。涉及的行：
  - 日期移到 Q：399、400、401、402、403、408、409、411、414、415、419、422、423、424、425、426、427、430、433、434、435。
  - 备注移回 M：399、400、401、402、410、411、414、415、417、418、419、425、427、428、430。
- 第 437–482 行是按 OP List 列序贴进来的。上次只到 476，正式表这次多了 477–482 这 6 行，格式相同，一起改回。规则：
  - K→J（Tech Owner）、L→K（人天）、原 N→L（预计发布）、M→O（确认截止时间）、J→R（10/13 Exp）。
  - 原 O、P 两格里没有日期，都是文字，全部移到 M（Comment）。涉及的行：438、441、443、451、459、463、475、478、481、482。
  - 第 463 行（811）原确认截止「？？？」原样移到了 O。
  - 第 483 行（837）只有前 7 列有值，不用改。
- 改后抽查（第 437–483 行全部读回）：第 437 行 J=William、L=10/14、O=10/14、R=10/15；第 482 行 J=Jun、K=8、L=12/17、M=496与687合并、O=12/5、R=10/30。
- 补「完成日期」（编排会话 18:42 的要求，**这些值是用发布日期近似的，不是实际完成日**）。规则：完成日期为空时，「更新发布时间」有值就用它，否则用「预计发布」，日期落在 2026-11-10 到 2026-12-02 之间才填。11 行都没有更新发布时间，所以都取的预计发布（L 列）：

| 行 | 编号 | 需求 | 填入的完成日期 |
|---|---|---|---|
| 421 | 333 | ExSD增加缓冲时间对非主站订单的影响调整（7.已取消） | 11/18/2026 |
| 470 | 691 | Zone Picking Phrase 2 - Sorting Improvement | 11/19/2026 |
| 472 | 838 | core 升级与 IAM / Secrets Manager 改造 | 11/21/2026 |
| 473 | 842 | ymlapi/3PL Seller Portal 渗透测试安全漏洞修复 | 11/28/2026 |
| 475 | 696 | Easypost backup 风险控制 | 11/28/2026 |
| 476 | 839 | NJ仓 WaitCancel 详情漏单 | 11/16/2026 |
| 477 | 845 | WMS APP 合单格位/层位与 Tote放置的实际格位不一致 | 11/25/2026 |
| 478 | 846 | 物流系统 - PO详情页“仓库”显示为空 | 11/26/2026 |
| 479 | 847 | Picking App 同库位多商品时 SCAN UPC 页图片/UPC 为空 | 11/27/2026 |
| 480 | 848 | 协助CGM查无批次的PO在库商品库存数 | 11/21/2026 |
| 481 | 844 | Central 订单统计页列表接口慢 SQL 优化 | 11/28/2026 |

  没有填的行：
  - 第 482 行（496，8.已合并）：更新发布时间是 12/5，不在区间内。
  - 第 463、465–469、471、474 行：没有预计发布，也没有日期格式的更新发布时间。比如 841「打包台传单活动支持」、840「Cubiscan程序 数据库安全改造」、838「LA 3PL 拣货路线调整」，这几条看板上看不到。

## 5. 删除了什么、保留了什么

删除：
- 副本里除 OP List、Closed OP 以外的全部 44 个页签：Form Responses 4、首页标准、Ops Project List_2020、Operation系统需求——2019、Ops Project List_2018、BSA Task List、物流系统项目、Ken's Operations Key Metrics、Ops Project (Old)、LAFC、Ops Project、BSA2022、WH 2021、OPS 2026、OPS 2025、Cost Down Brainstorm、Closed OP 2024、OPS 2023、Q4 2024 PJTPri、OPS 2022、MKPL+FA RP、System PS、CS 2021、TRANS2023、OE&ICQA2023、SC2023、Pivot Table 4、BI数据、WMS需求、PO需求、20190529_项目清单、Stella、Transportation、Fulfillment Cost Saving、ICQA Tasks、Scorecard、Kyle、Botong、New Warehouse FC BSA 5.22.2017、WMS BSA 5.26.2017、PE Tasks、客服问题汇总、SC Tasks、NJ FC。
- 旧的 OP List、Closed OP（里面有 [TEST] 行和测试编号 851–877），已被正式数据替换。
- OP List 的 R1「New No. →→→」文字和 S1 的 `=max(A:A)+1` 公式。

检查后保留：
- 两页都没有隐藏行，也没有隐藏列（已读 rowMetadata 和 columnMetadata 确认），所以没有隐藏内容需要删。
- OP List：T1 的流程文字、条件格式 1 条、数据验证、分区标题合并 A:Q（第 2、4、61、90 行）。
- Closed OP：10/13 Exp 等数据列、T2 和 W2 两个透视表、条件格式 10 条、A:M 的基本筛选（没有筛选条件）。
- [TEST] 检查：四个视图的页面文字里都没有「[TEST]」，正式数据里也没有测试行。

## 6. 辅助表格清理

| 页 | 删除 | 保留 |
|---|---|---|
| 排期明细 | 10 行：编号 866、867、868、869、870、871、865、860（3 行） | 801 Jun 11/26–12/9 10 天；843 Luke 11/25–12/1 5 天（见第 10 节） |
| 工作日历 | 5 行：12/22、12/23 放假，12/13 调休上班，12/7 Perry 加班，12/9 Luke 请假（都标了 [TEST]） | 2027-01-01 待定「等 HR 通知」。12/25 是周五，本来就上班，计划里写了不用加一条，所以日历里没有这一条，也没有补 |
| 延期标注 | 1 行：871 外部依赖 [TEST] | 无 |
| 提醒 | 3 行：867、873、874 [TEST] | 无 |
| 变更日志 | 283 行：编号大于 850 或含 [TEST] 的记录 | 66 行，都是测试过程中对真实编号或全局设置的操作（见第 10 节） |
| 例会基线 | 192 行：12/1 的测试基线 102 行，加上本次误存的 12/3 基线 91 行（见第 8 节） | 只剩表头 |
| 配置 | 只改了编号计数器（见第 7 节） | 人员名单和参数不变。William 是管理员；邮件设置是每周、周二、9 点 |

## 7. 编号计数器

- 先按两页最大编号重算为 850（OP List 最大 850，Closed OP 最大 848），再运行 `runNumberingNow`，补上 4 个编号：
  - 851：Tranship - QC 数量锁定（第 94 行）
  - 852：统一优化 picking OOS 流程为 group batch OOS 的方式（第 95 行）
  - 853：Gofo Onboard（第 96 行）
  - 854：Support Hank 追单项目（第 98 行）
- 计数器现在是 **854**。Adhoc 区没有需求，所以不用补编号。
- 补编号以后运行 `runSortNow` 排了一次 Developing。新增区没有移进 Developing 的需求，只有 836 IRDR 任务生成优化（Priority 50）从第 21 位移到第 23 位。

## 8. 基线

- 18:40 按任务说明保存过一次基线（日期 2026-12-03，91 条）。18:42 编排会话通知，会前不要存基线。所以已把 12/3 这次和旧的 12/1 测试基线全部删掉，例会基线页现在只有表头。
- 现在例会视图显示「还没有例会基线」，三个变化卡片都是 0，会后由主人自己点「保存基线」。这次保存会在变更日志里留下一条「例会基线」记录，没有删。

## 9. 触发器和快照

- `listTriggers`：5 个触发器都在。onSourceEdit（ON_EDIT）和 onSourceChange（ON_CHANGE）指向副本 `1Twq8bEj…`；dailyJob 每天 7 点（Asia/Shanghai），digestTick 每小时一次，snapshotTick 每分钟一次。`productionTriggerCount = 0`。
- 快照：所有改动做完以后（包括删除基线、补完成日期），先用 `debugSnapshotState(true)` 清掉缓存，再用 `snapshotTick` 重建。最后状态：stale=false，hasChunk0=true，builtAt 1796255100262。

## 10. 验收（主人 Chrome，管理员 William He）

| 项 | 结果 |
|---|---|
| 打开耗时（有快照，到时间轴出现条块） | 2.18 秒和 2.72 秒 |
| 时间轴 | 显示正式数据。往前翻两周能看到 11/24 以后完成的灰色条块：OP-40984、OP-35389、OP-40842（旗标）、OP-40995、OP-41045、OP-41084 |
| 状态看板 | 「6.已完成」列 6 张卡片，都标「已归档」 |
| 风险清单 | 21 项，没有报错 |
| 例会 | 「还没有例会基线」，没有报错。未来 4 周按人显示正式需求 |
| [TEST] | 四个视图里都没有 |
| 新增表单 Function 下拉 | 19 个选项加「（不填）」（BPM、CD/TS、Dashboard …） |

截图都逐张看过：
- `d:\code\kiroWP\docs\active\ops-op-board\data-import\01-timeline.png`
- `d:\code\kiroWP\docs\active\ops-op-board\data-import\02-kanban.png`
- `d:\code\kiroWP\docs\active\ops-op-board\data-import\03-risk.png`
- `d:\code\kiroWP\docs\active\ops-op-board\data-import\04-meeting.png`
- `d:\code\kiroWP\docs\active\ops-op-board\data-import\05-add-form.png`
- `d:\code\kiroWP\docs\active\ops-op-board\data-import\06-timeline-past-weeks.png`

Playwright 用过的标签页最后导航回了 about:blank，没有关闭：它是浏览器里最后一个标签页，关掉会关掉主人的 Chrome 窗口。

## 11. 需要主人确认的事项

1. **11/16–11/21 完成的 5 条在看板上看不到**：333、691、838、839、848，完成日期已经补上。原因是看板的「最近归档」规则（`CLOSED_RECENT_PAST_WEEKS = 1`，在 Constants.js）只显示本周期开始（12/1）前 1 周以内完成的，也就是 11/24 以后完成的。想让过去两周（11/17 起）都显示，要把这个值改成 2，再推送并发布新版本。改了以后看板显示范围会变，属于产品决定，而且我这里没有推送和部署的工具，所以没有改。请主人决定要不要改。
2. **补的完成日期是近似值**：见第 4 节的表，都取自「预计发布」。会上如果有出入，以实际完成日为准。
3. **排期明细保留的 2 行**：801 Jun 11/26–12/9 10 天、843 Luke 11/25–12/1 5 天，是 12/2 走查时通过看板写的。它们和正式表的人天、日期一致，但不是业务同事录入的。保留就会按明细计负载，删掉就按人天推算。请确认留还是删。
4. **变更日志保留的 66 行**：都是测试期间对旧副本的操作，包括：
   - 11/30 维护编号 850 和 Developing 排序。
   - 12/1 看板上把 845–848 归档，以及邮件设置、工作日历、批量终态、手动排序的记录。
   - 12/2 对 801、843 的排期和计划开始改动（34 行）。
   - 汇总邮件记录。
   - 本次保存基线的 1 行。

   这些记录不属于正式数据，建议全部删掉。因为拿不准，所以先列在这里，没有删。
5. **Closed OP 的「Chirs」**：透视表里显示 2 条，按上次的做法没有改。要改成「Chris Li」的话，透视表的人名统计会变。
6. **数据问题**：看板的数据问题清单列了这些，都是正式表本来的样子，没有改：
   - 编号 690、696、694、693、692、798 的 OP No. 列写的是日期。
   - 802 和 564 的 OP No. 都是 OP-31504。
   - 第 95 行 BSA期望写的是「技术评估 1 周可完成」。

   要不要请业务同事在正式表里修正，由主人决定。
