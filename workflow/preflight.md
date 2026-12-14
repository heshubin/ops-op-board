# Ops × Tech 项目看板：开工准备记录（preflight）

- 时间：2026-11-30 04:19（本机 UTC-5）= 2026-11-30 17:19（中国时间）
- 测试副本：`1Twq8bEj46pY0LqWy3HmPQ868D1vgE9GoLUFlN8TUlM4`（标题「[TEST] Ops Project List - Board 测试副本」，46 个页）
- 正式表：`1HrfnB-x6LtCPKlCRDkbl4qqhiawRpHg74E4e80r6SDo`，本步骤只读了 `OP List!A1:P110` 用来核对，没有任何写入
- 本步骤没有创建 Apps Script 项目，没有写任何表格，没有发邮件

## 1. 工具可用性

| 工具 | 调用 | 结果 | 结论 |
|---|---|---|---|
| google_workspace MCP | `get_spreadsheet_info`（测试副本，user_google_email = william.he@yamibuy.com） | 成功，返回 46 个页和条件格式，没有出现「ACTION REQUIRED」 | 在 workflow 步骤里可以用，当前授权有效 |
| google-sheets MCP | `get_sheet_data`（OP List、Closed OP 多个区域，含一次 `include_grid_data`）、`get_sheet_formulas` | 都成功 | 在 workflow 步骤里可以用 |
| Playwright MCP | `browser_tabs list`、`browser_navigate`（测试副本网址）、`browser_evaluate` | 都成功。浏览器是非 headless 的 Chrome 158（`navigator.webdriver = false`），只有一个空白标签。打开测试副本被跳转到 `accounts.google.com` 登录页，标题「Google 表格：登录」 | 工具可以用，但这个 Chrome **没有登录 Google**。截取看板（域内访问）前，需要主人在这个 Chrome 里登录 william.he@yamibuy.com |

补充说明：
- `manage_script_project` 只有 create / delete 两个动作，没有只读动作，所以本步骤没有调用它。Apps Script 相关工具的 schema 已加载，能否建项目要等下一步第一次 create 才能确认。如果返回「Apps Script API 未启用」，需要主人在 https://script.google.com/home/usersettings 打开「Google Apps Script API」开关。
- 结论：三类工具都能在 workflow 步骤里直接使用，不需要编排会话代为部署。

## 2. 测试副本核对（对照 brief「已核实的表格结构和数据问题」）

测试副本 `OP List!A1:P110` 和正式表同一区域逐行对比，内容一致（正式表 11/30 之后没有新改动）。

### 2.1 一致的项

| # | brief 描述 | 测试副本实际 |
|---|---|---|
| 1 | A–P 列：编号、Function、Project Name、Priority、Project Owner、OP No.、Status、添加日期、BSA期望、10/13 Exp、Tech Owner、人天、确认截止时间、预计发布时间、更新发布时间、Comment | 一致。细节：A1 是两个空格，不是空串；D1 是 `Priority \n(100 MAX)`、F1 是 `OP No.\n(加链接)`，表头含换行，按表头名匹配时要先去掉换行和多余空格 |
| 2 | Q1「New No. →→→」，R1 `=max(A:A)+1` | 一致：Q1 = `New No.  →→→`（两个空格），R1 公式 `=max(A:A)+1`，当前值 850 |
| 3 | 分区标题 Adhoc（红底）、Developing（蓝底）、Waiting Pool、新增/未排优先级 | 一致：A2 Adhoc 底色 #FF0000，A4 Developing 底色 #4A86E8，A68 Waiting Pool，A98 新增/未排优先级。A2、A4 标题行合并了 A:P |
| 4 | 新增区有自己的表头 No.、需求方、工时、预计发布 | 一致：第 99 行 = No.、Function、Project Name、Priority、Project Owner、需求方、Status、添加日期、BSA期望、（空）、Tech Owner、工时、（空）、预计发布、（空）、Comment |
| 5 | 新增区 F 列表头「需求方」，实际填 OP 号 | 一致：840 → OP-40614，849 → OP-32977，其余 4 行为空 |
| 6 | 状态值 1、2、3、4、5、6、8、9 | OP List 里出现了 1.需求中、2.待确认、3.待开发、4.开发中、6.已完成、8.已合并、9.Hold；目前没有 5.测试中 的行 |
| 7 | Closed OP 只有 A–M 13 列，O 列往右是透视表，旧数据写 `5.已完成` | 一致：表头 `#`、Function、Project Name、Priority、Product Manager、OP No.、Status、添加日期、BSA期望、Tech Owner、人天、预计发布、Comment；O 列起是透视表（Product Manager / COUNTUNIQUE of OP No. …）；第 2 行起是 `5.已完成` |
| 8 | 编号 840 重复 | 一致：第 15 行「PD 慢SQL优化」（Developing，Wheat，OP-40905，添加 11/20）；第 102 行「Tranship - QC 数量锁定」（新增区，Eaven，OP-40614，添加 11/11） |
| 9 | 新增区有没编号的行 | 一致：第 103 行「统一优化 picking OOS 流程为 group batch OOS 的方式：输入实际拣货数量」，第 104 行「Gofo Onboard」 |
| 10 | Developing 区排序乱了 | 一致：例如 846（80）排在 847（82）、848（83）前面；第 34 行起的需求都没有 Priority |

### 2.2 不一致的项和新发现

| # | 内容 | 影响 |
|---|---|---|
| A | **OP No. 填成日期的只有 6 行，不是 7 行**：690（第 36 行，`11/1/2026`）、696（第 49 行，`8/31/2026`）、694（第 50 行，`8/21/2026`）、693（第 51 行，`11/15/2026`）、692（第 52 行，`11/15/2026`）、798（第 57 行，`11/15/2026`）。**802（第 37 行）填的是 `OP-31504`**，和 564（第 38 行「YML Ad hoc 盘点任务逻辑添加」）的 OP 号相同。正式表也是这样 | 需要主人给出 6 个 OP 号，并确认 802 和 564 谁的 OP-31504 是对的 |
| B | **人天列里没有文字**。测试副本和正式表的 OP List 人天列（L 列）当前都是数字或空：1、10、12、5、1.5、6、8、4、4、1、1、0.5。brief 提到的「next 待提 6」没有找到。文字只出现在 Closed OP 的历史行：例如 322「7天」、329「2天」、6648「4+2」、640「10+6」 | OP List 不需要修人天。Closed OP 的人天不参与负载计算 |
| C | **Closed OP 有 `7.已取消`**，brief 和设计文档的状态列表里都没有。最近还在用，例如第 436 行 697「Restock任务优化」（8/12 添加）、第 463 行 811「Space Utilization 调整」（9/15 添加）。Closed OP 里还混着旧编码：`6.已取消`、`7.已合并`、`8.Hold`，以及新编码 `6.已完成`、`8.已合并`、`9.Hold` | 设计只规定了 6.已完成 自动归档，没有说 7.已取消 怎么处理。看板读 Closed OP 时必须按完整状态文字判断，不能只看数字前缀（`6.已取消` 和 `6.已完成` 前缀相同） |
| D | **Closed OP 第 437–476 行（共 40 行，10 月以来手工归档的）错了一列**：这些行是按 OP List 的列序粘贴的，J = 10/13 Exp、K = Tech Owner、L = 人天、M = 确认截止时间、N = 预计发布时间；而 Closed OP 表头是 J = Tech Owner、K = 人天、L = 预计发布、M = Comment。例：第 472 行 838「core 升级与 IAM / Secrets Manager 改造」，J 空、K = Perry、L = 10、N = 11/21/2026 | 看板按表头读 Closed OP 时，这 40 行的 Tech Owner、人天、预计发布都会读错，而它们正是时间轴「上一周」和例会视图「完成了什么」要显示的最近完成项 |
| E | **Closed OP 没有「完成日期」列**，也没有 确认截止时间、计划开始、更新发布时间、10/13 Exp。设计 §10 写「按列名映射追加到 A 到 M 列，写入完成日期」，但 A–M 里没有完成日期可写；N 列是数据和透视表之间的空列 | 归档时这些值写到哪里，需要主人定 |
| F | **Closed OP 最大编号是 6649**：第 348 行 6649「Speedx 关闭所有 zipcode - 20260409」（4/9/2026 添加）、第 349 行 6648「2026安全改造项目」（4/8/2026 添加），前后行是 640、626、650、652，很可能是 649、648 的笔误 | 设计 §10 规定计数器初始值取 OP List 和 Closed OP 的最大编号。不改的话，下一个编号会是 6650，不是 850 |
| G | **OP List 和 Closed OP 之间有 18 个编号重复**（不同需求用了同一个编号）：333、365、414、421、609、692、693、696、812、813、834、836、837、840、841、843、844、845。Closed OP 内部也有大量重复（例如 350、808、829、835 各出现 4 次），第 27、431、432 行编号为空 | 设计 §11 要求编号唯一。如果把唯一性范围扩到 Closed OP，要改的历史数据很多；845 归档进 Closed OP 后，那里会有两个 845 |
| H | OP List 第 67 行只有 A 列一个值 `357`（Developing 区末尾），第 97 行只有 `393`（Waiting Pool 区末尾），都是普通值，不是公式。357 在 Closed OP 也出现过两次 | 脚本会把它们当成没有名称的需求行，或者要跳过 |
| I | Developing 区里已经是 `6.已完成` 的 4 行：845（第 6 行）、846（第 16 行）、847（第 17 行）、848（第 18 行）；已经是 `9.Hold` 的 1 行：499（第 64 行「shipping invoice模板更新-Ontrac」） | D4、D6 是在「状态改为」时触发，这 5 行已经是这个状态，不会触发 |
| J | Waiting Pool 第 70、71 行（620、609）的 Priority 填的是文字 `Ad Hoc` | 计划按「没有 Priority」处理（排在最后），这是设计 §10 已有的规则 |
| K | 人名写法不统一：Project Owner 有 `Chirs`（798；Closed OP 里也有）、`Eaven `（396、256，带尾随空格）、`William`、`Kyle`、`Wheat`；Tech Owner 有 `nikki`（848），Closed OP 还有 `luke`、`james`、`william`、`William/Jun`、`全组` | 计划匹配人名时去空格、忽略大小写。`Chirs` 是谁需要主人确认 |
| L | OP No. 格式不统一：573 `OP-36469\nOP-31836`、609 `OP-31895\nOP-31794`（一格两个 OP 号）；801 `OP 38307`、686 `OP 36677`（空格代替短横线） | 计划用正则把一格里的 OP 号都识别出来，不改表格 |
| M | OP List 的 S1 有一段文字「需求分析-->功能梳理-->流程设计-->绘制框架-->完善细节-->复读文档」，brief 没提 | 不影响，读表头时只认已知列名 |
| N | 表格时区是 `America/Los_Angeles`，设计要求脚本按 Asia/Shanghai | 不改表格时区。写日期时脚本按表格时区写入纯日期，避免差一天 |
| O | Adhoc 区当前为空（第 3 行是空行） | 测试 Adhoc 识别时需要在测试副本里加测试行 |
| P | 新增区 849「Kaizen - 补货任务增加商品图片」OP-32977，和 Closed OP 第 417 行 602（6.已完成）是同一个 OP 号、同一个名称 | 只记录，不处理 |

## 3. 需要主人回答的问题

（已通过 send_message warning 发给主人，回答原文见第 5 节）

1. **配置页：每个人的邮箱和角色。** 预填如下，请补邮箱、改正角色：
   - 管理员：William（不计入产能）
   - 技术（计入产能，默认每周 5 天）：Chris、Jun、Nikki、Luke、James、Perry
   - 业务：Sophie、Claire、Eaven、Ziyi、Sally、Jeff、Magi、Kyle、Wheat
   - `Chirs`（798 的 Project Owner）是谁？是开发 Chris，还是另一位业务？
2. **OP No. 填成日期的 6 行**，实际 OP 号是多少：690、696、694、693、692、798。另外 802 和 564 都是 OP-31504，哪条是对的，另一条应该是多少？
3. **人天**：OP List 人天列目前没有文字，不需要改。Closed OP 历史行里的「7天」「4+2」等文字看板不用，是否保持不动？
4. **重复编号 840**：保留哪一条？另一条由计数器给新号。
   - A：保留 Developing 的「PD 慢SQL优化」，「Tranship - QC 数量锁定」改新号
   - B：反过来
5. **Closed OP 的 6649、6648**：是否在测试副本改成 649、648？不改的话计数器会从 6650 开始。
6. **编号唯一的范围**：OP List 和 Closed OP 之间有 18 个编号重复，Closed OP 内部也有很多重复。是否只要求 OP List 内唯一、Closed OP 历史数据不动？
7. **Closed OP 第 437–476 行错列**：是否在测试副本上把这 40 行改回 Closed OP 的列序（去掉多出来的 10/13 Exp，K→J、L→K、N→L，M 的确认截止时间丢弃或放进 Comment）？正式表上的同样修正留到 P5，另行批准。
8. **归档时 Closed OP 缺的列**（完成日期，以及 确认截止时间、计划开始、更新发布时间）写到哪？
   - A：在 Closed OP 的 M 列后插入「完成日期」等列，透视表整体右移
   - B：完成日期写进「预计发布」列，其余丢弃
   - C：其他
9. **`7.已取消`**：是否和 6.已完成 一样自动归档到 Closed OP？
10. **首次运行**：已经是 6.已完成 的 845、846、847、848，和 Developing 里已经是 9.Hold 的 499，是否在第一次运行时一次性归档、移动？
11. **OP List 第 67 行的 `357`、第 97 行的 `393`**（只有编号，没有内容）：是否清掉？

另外两件要主人做的事（现在不阻塞）：
- 截看板图之前，需要主人在 Playwright 连接的 Chrome 里登录 william.he@yamibuy.com。
- 第一次建 Apps Script 项目时，如果提示 API 未启用，需要主人打开 https://script.google.com/home/usersettings 里的「Google Apps Script API」开关。

## 4. 本地目录

已创建：
- `d:/code/kiroWP/docs/active/ops-op-board/workflow/`
- `d:/code/kiroWP/docs/active/ops-op-board/src/`
- `d:/code/kiroWP/docs/active/ops-op-board/screenshots/`
- `d:/code/kiroWP/docs/active/ops-op-board/verification/`

## 5. 主人回答原文

2026-11-30 由编排会话分两批转达，原文照录。

**第一批**（当时第 2、4 题和邮箱里的几处疑问还在等主人确认）：

> 1 配置页（邮箱一律转成小写保存）
> - 管理员：william.he@yamibuy.com，不计入产能。
> - 技术，计入产能：aiden.duan、chris.li、james.wu、jun.qu、luke.yang、nikki.ma，域名都是 @yamibuy.com；perry.wang@yami.com 的域名待确认。Aiden 是团队名单上没有的新成员。
> - 业务，主人说「大部分是业务人员」，是否全部按业务处理待确认，域名都是 @yamibuy.com：chris.peng、claire.zhao、eaven.wang、han.liu、jason.huo、jeff.gu、jerry.yeh、kyle.yao、little.lyu、xiaolu.li、magi.ma、sally.jia、sophie.xu、spark.lin、kunxin.chen、ziyi.fang。
> - Wheat 的邮箱还没给。
> - 798 的「Chirs」是笔误，应为技术 Chris（chris.li），在测试副本里改正。
> - 注意：技术 chris.li 和业务 chris.peng 都叫 Chris。表格里只写名字，名字和邮箱怎么对应，需要在计划里说清楚。
>
> 3 人天保持不动。
>
> 5 改：6649 改成 649，6648 改成 648。改之前先确认 649 和 648 没有被占用。
>
> 6 只要求 OP List 内编号唯一，Closed OP 的历史数据不动。
>
> 7 在测试副本上把那 40 行改回 Closed OP 的列序。
>
> 8 主人原话：「close OP里面，需要什么后面可以统一规范好，以确保能使用和统计就可以」。
> - 理解：可以按需要统一规范 Closed OP 的列，比如新增完成日期、确认截止、计划开始、更新发布等列，只在测试副本上改。
> - 前提：现有数据能正常使用，透视表的统计结果不受影响。
> - 具体方案在计划里写清楚，给主人确认。
>
> 9 「7.已取消」和「6.已完成」一样自动归档。
>
> 10 第一次运行时不要自动处理。在看板上给管理员一个手动触发按钮，用来批量归档已经是已完成或已取消的行，以及批量移动已经是 Hold 的行。
>
> 11 空行和不完整的行（例如只有编号的 357、393）不用清理，保留原样。读取和统计时忽略没有 Project Name 的行，让列表兼容这类行，不能影响统计数据。

**第二批**（前面待定的几项都定了）：

> 2 OP 号
> - 690、696、694、693、692、798 这 6 行目前都没有 OP 号，看板按「无 OP 号」显示，不要编造。
> - 802 和 564 都写成 OP-31504，可能是人为填错，主人之后联系业务改正。现在两行都保持原样。
>
> 4 选 A：「PD 慢SQL优化」保留编号 840，「Tranship - QC 数量锁定」换一个新编号。
>
> 1 人员和配置页的补充
> - 域名：所有人的邮箱用 @yami.com 和 @yamibuy.com 都可以，识别身份时两个域名都要认（按 @ 前面的部分匹配）。perry.wang@yami.com 不是笔误。
> - 计入产能的开发共 5 人：Chris Li、Jun Qu、Luke Yang、Nikki Ma、Perry Wang。
> - Aiden（aiden.duan）是开发，但最近几个月在休假。按理解，配置为技术角色、暂不计入产能，主人可以随时改回计入。
> - James（james.wu）是组外的支持，不算正式开发。按理解，配置为技术角色，可以改日期、状态和负责人，但不计入产能。
> - Wheat 是 wheat.zhang@yamibuy.com，业务。
> - 除技术人员以外，其他人暂时都按业务处理，主人之后再细分。
> - 业务的 chris.peng 是库管。他提的需求，Project Owner 直接写 chris.peng。
> - 配置页加「全名」列，全名从邮箱推出来，例如 Chris Li、Chris Peng、Wheat Zhang、Ziyi Fang，交给主人核对。
> - 主人说「后续人员名称都完善一下全名，便于系统识别」。
>   - 理解：名字匹配要同时支持名、全名和邮箱前缀。
>   - 表格里的 Project Owner / Tech Owner 现在不批量改，主人之后再补全。
>   - 只写名「Chris」又无法区分是谁时，默认指技术 Chris Li（chris.li），并在数据问题清单里标出来。

### 5.1 每题状态

| 题 | 状态 | 结论 |
|---|---|---|
| 1 配置页邮箱和角色 | 已回答 | 人员表见 5.5。@yami.com 和 @yamibuy.com 都认，按 @ 前面的部分匹配；perry.wang@yami.com 不是笔误。计入产能 5 人：Chris Li、Jun Qu、Luke Yang、Nikki Ma、Perry Wang。Aiden、James 是技术角色、不计入产能。Wheat = wheat.zhang@yamibuy.com。技术以外的人暂时都按业务。配置页加「全名」列，交主人核对 |
| 1 补充「Chirs」 | 已回答 | OP List 798 的 Project Owner 改成技术 Chris（chris.li），只改测试副本，P0 执行 |
| 1 补充 同名 Chris | 已回答 | 匹配同时支持名、全名、邮箱前缀。只写「Chris」无法区分时默认 chris.li，并在数据问题清单里标出。chris.peng 提的需求，Project Owner 直接写 chris.peng。表格里现有的人名不批量改 |
| 2 6 行 OP 号；802 / 564 的 OP-31504 | 已回答 | 690、696、694、693、692、798 没有 OP 号，看板显示「无 OP 号」，不编造；表格里的日期值是否清掉，主人没说，P0 不改表格，只在读取时识别为无 OP 号。802、564 都保持 OP-31504 原样，主人之后找业务改 |
| 3 人天 | 已回答 | 保持不动 |
| 4 重复编号 840 改哪条 | 已回答 | 选 A：「PD 慢SQL优化」保留 840；「Tranship - QC 数量锁定」（新增区第 102 行）由计数器给新编号 |
| 5 6649、6648 | 已回答 | 改成 649、648，P0 执行。占用检查见 5.2 |
| 6 编号唯一范围 | 已回答 | 只要求 OP List 内唯一，Closed OP 历史不动 |
| 7 Closed OP 第 437–476 行错列 | 已回答 | 在测试副本上改回 Closed OP 列序，P0 执行 |
| 8 Closed OP 缺列 | 已回答（方案待定） | 可以统一规范 Closed OP 的列（新增完成日期等），只改测试副本；前提是现有数据可用、透视表统计结果不变。具体方案在计划里写清楚，交主人确认 |
| 9 7.已取消 | 已回答 | 和 6.已完成 一样自动归档 |
| 10 已是终态的行 | 已回答 | 首次运行不自动处理；看板给管理员一个手动按钮，批量归档已是 6.已完成 / 7.已取消 的行，批量移动已是 9.Hold 的行 |
| 11 357、393 这类行 | 已回答 | 保留原样；读取和统计时忽略没有 Project Name 的行 |

### 5.2 按回答补做的只读核对（2026-11-30，测试副本）

- **649、648 没有被占用**：`find_in_spreadsheet` 在 OP List 搜「649」「648」无结果；在 Closed OP 只命中 A348 `6649`、A349 `6648` 本身，以及 F152 `OP-19648`、F180 `OP-19649`（OP 号里的子串，不是编号）。可以改。
- **「Chirs」出现的位置**：OP List E57（798）；Closed OP E403（808「PD加拿大拣货路线回滚」）、E413（815「打包台新增"iPhone Duo"传单提醒」）；Closed OP O3 是透视表的一个分组名「Chirs」。主人只要求改 OP List 798。Closed OP 的两行属于历史数据，按第 6 题不动；如果改了，透视表 O3 的「Chirs」分组会消失、计数并入别的分组，影响统计结果。计划里需要写明读取时怎么把「Chirs」映射到人。
- **错列范围复核**：第 436 行（697，7.已取消）是 Closed OP 列序；第 437 行（827）起到第 476 行（839）共 40 行，Tech Owner 都在 K 列，确认是错列范围。

### 5.3 和设计文档、brief 不一致的新情况（交给计划步骤处理）

- **计入产能的开发是 5 人，不是 6 人**：Chris Li、Jun Qu、Luke Yang、Nikki Ma、Perry Wang。James 是组外支持，Aiden 在休假，都是技术角色、不计入产能。设计 §1 写「6 名开发」，产能计算按配置页的「计入产能 = Y」人数算，不写死人数。
- **身份识别**：按邮箱 @ 前面的部分匹配，只认 @yami.com 和 @yamibuy.com 两个域名，其他域名一律按无权限处理（不能只比前缀，否则别的域名的同名前缀也能拿到权限）。
- **风险，实现时验证**：部署访问范围是「yamibuy.com 内的任何人」。如果 yami.com 是同一个 Google Workspace 的别名或次级域名，Perry 可以正常打开；如果是另一个 Workspace，Perry 打不开看板。P3/P4 验证权限时要让 Perry 实际打开一次，打不开就停下来问主人。
- **业务名单比 brief 多**：chris.peng、han.liu、jason.huo、jerry.yeh、little.lyu、xiaolu.li、spark.lin、kunxin.chen，加上 wheat.zhang。
- **人名匹配规则**（主人已定）：配置页加「全名」列。匹配时同时认名、全名、邮箱前缀，去掉首尾空格、忽略大小写。只写「Chris」时默认 chris.li，并在数据问题清单里标出；Project Owner 写「chris.peng」时对应业务 Chris Peng。
- **表格里出现、但不在人员表里的名字**：OP List 现在全部能对上。Closed OP 历史行里有 David、Jessie、Leah、Evan、Roy、owen、`William/Jun`、`全组` 等，Closed OP 历史不参与负载计算，看板只按原文显示，列进数据问题清单。
- 首次运行不自动处理已是终态的行，需要新增一个管理员批量按钮（设计 §8、§10 没有）。
- 7.已取消 也自动归档（设计 D4 只写了 6.已完成）。
- OP No. 列填的是日期时，看板显示「无 OP 号」。识别规则：单元格里找不到 `OP` 加数字（允许 `OP-`、`OP `、小写 `op-`）就算没有 OP 号。

### 5.4 P0 待执行的测试副本数据修改（本步骤不执行）

1. OP List E57：`Chirs` → 技术 Chris。建议直接写全名 `Chris Li`，因为主人要求以后补全名，写全名也不会和 Chris Peng 混淆。如果计划步骤决定只写名 `Chris`，按默认规则也对应 chris.li。
2. Closed OP A348：`6649` → `649`；A349：`6648` → `648`（已确认 649、648 没被占用）。
3. Closed OP 第 437–476 行改回 Closed OP 列序。
4. Closed OP 列规范（新增完成日期等列），等计划里的方案经主人确认后再做，前提是透视表的统计结果不变。
5. 重复编号 840：新增区第 102 行「Tranship - QC 数量锁定」换新编号。新增区没编号的两行（第 103、104 行）也由计数器补编号。新编号由脚本计数器给出（计数器初始值 = OP List 和 Closed OP 的最大编号；6649、6648 改完后，两页最大值是 849，所以从 850 开始，和 R1 当前值 850 一致）。
6. 不改：6 行没有 OP 号的需求、802 和 564 的 OP-31504、人天、357 和 393 这类不完整行、Closed OP 其他历史数据、表格里其他人名写法。

做这些修改前，先给测试副本做一次版本记录或导出备份（brief 约束）。

### 5.5 配置页人员表（预填，全名从邮箱推出，交主人核对）

邮箱一律小写保存。「默认每周天数」都填 5。

| 全名 | 名 | 邮箱 | 角色 | 计入产能 | 备注 |
|---|---|---|---|---|---|
| William He | William | william.he@yamibuy.com | 管理员 | N | PM，可以在看板上添加自己的工作（D14） |
| Chris Li | Chris | chris.li@yamibuy.com | 技术 | Y | 只写「Chris」时默认是他 |
| Jun Qu | Jun | jun.qu@yamibuy.com | 技术 | Y | |
| Luke Yang | Luke | luke.yang@yamibuy.com | 技术 | Y | |
| Nikki Ma | Nikki | nikki.ma@yamibuy.com | 技术 | Y | |
| Perry Wang | Perry | perry.wang@yami.com | 技术 | Y | 域名 @yami.com，不是笔误 |
| Aiden Duan | Aiden | aiden.duan@yamibuy.com | 技术 | N | 休假中，主人可以随时改回 Y |
| James Wu | James | james.wu@yamibuy.com | 技术 | N | 组外支持 |
| Chris Peng | Chris | chris.peng@yamibuy.com | 业务 | N | 库管；他的需求 Project Owner 写 chris.peng |
| Claire Zhao | Claire | claire.zhao@yamibuy.com | 业务 | N | |
| Eaven Wang | Eaven | eaven.wang@yamibuy.com | 业务 | N | |
| Han Liu | Han | han.liu@yamibuy.com | 业务 | N | |
| Jason Huo | Jason | jason.huo@yamibuy.com | 业务 | N | |
| Jeff Gu | Jeff | jeff.gu@yamibuy.com | 业务 | N | |
| Jerry Yeh | Jerry | jerry.yeh@yamibuy.com | 业务 | N | |
| Kyle Yao | Kyle | kyle.yao@yamibuy.com | 业务 | N | |
| Little Lyu | Little | little.lyu@yamibuy.com | 业务 | N | |
| Xiaolu Li | Xiaolu | xiaolu.li@yamibuy.com | 业务 | N | |
| Magi Ma | Magi | magi.ma@yamibuy.com | 业务 | N | |
| Sally Jia | Sally | sally.jia@yamibuy.com | 业务 | N | |
| Sophie Xu | Sophie | sophie.xu@yamibuy.com | 业务 | N | |
| Spark Lin | Spark | spark.lin@yamibuy.com | 业务 | N | |
| Kunxin Chen | Kunxin | kunxin.chen@yamibuy.com | 业务 | N | |
| Ziyi Fang | Ziyi | ziyi.fang@yamibuy.com | 业务 | N | |
| Wheat Zhang | Wheat | wheat.zhang@yamibuy.com | 业务 | N | |

共 25 人：管理员 1，技术 7（计入产能 5），业务 17。
