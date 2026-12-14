# Ops × Tech 项目看板 D1–D23 对照表（测试副本）

- 作者：William.He（记录：Kiro）
- 设计：`d:/code/kiroWP/docs/active/ops-op-board/2026-11-30-ops-op-board-design.md`
- 计划：`d:/code/kiroWP/docs/active/ops-op-board/workflow/plan.md`
- 测试副本：`1Twq8bEj46pY0LqWy3HmPQ868D1vgE9GoLUFlN8TUlM4`（「[TEST] Ops Project List - Board 测试副本」）。正式表 `1HrfnB-x6LtCPKlCRDkbl4qqhiawRpHg74E4e80r6SDo` 只读，未写入。

- Apps Script 项目（最终使用）：主人已有的独立项目「PD Project Dashboard」，script ID `1T__5Fh_EXh6qlZsos_48W78pkuaIPQAiaY4_k5I_S8w6O_At8IWFd_SC`（主人 11/30 要求复用，原来只有几行的 doGet 测试代码，已整体替换）。部署「Ops Board 测试」ID `AKfycbxedk4Dl0KtwjfggtngjBr1E7lhkPPLC6-cpOYitJoMGZID91yxJtu8vuk_olkuAiKV-A`（版本 3）；主人原来的部署「PD 看板 应用」（版本 1）保留未动。
- 重试时多建的项目「Ops Board（测试）」`1OEclF-YnSa8Q37UKUolxXDymd2-MTwdI0WmyrlgK5YUxxdfNudC6xkrJ` 未使用、未删除，待主人清理。
- 辅助表格：「Ops Board 数据（测试）」`1j2wSJ-TrIAzYgP4TG2TPue6zvESc2e0wpDuf1yOIPaU`。

## 备份记录

| 时间（中国时间） | 备份文件名 | Drive 文件 ID | 说明 |
|---|---|---|---|
| 2026-11-30 18:44 | [BACKUP P0前 2026-11-30] [TEST] Ops Project List | `1KmKQWWCs7KfBmTsPliTWIIuP0DLI9b1I82nNYxvx5kw` | FEAT-001 任务 1，`copy_drive_file` 复制测试副本，放 Drive 根目录；做 P0 数据修正之前 |
| 2026-11-30 19:34 | [BACKUP P1前 2026-11-30] [TEST] Ops Project List | `1sFByT__ZFm6pSgRt6KCrC1FoXgEbS36TRu7DPoj-tiY` | FEAT-002 任务 7 要求的第二次备份，`copy_drive_file`，放 Drive 根目录；在 runNumberingNow 和第一次 runSortNow 之前做，P1 没有写过测试副本 |

## Closed OP 透视表改前读数（FEAT-001 任务 1，2026-11-30 18:44）

`Closed OP!O2:P34`（行 = Product Manager，值 = COUNTUNIQUE of OP No.）：

| Product Manager | COUNTUNIQUE of OP No. |
|---|---|
| Chirs | 2 |
| Claire | 13 |
| David | 8 |
| Dean | 1 |
| Divid | 2 |
| Eaven | 61 |
| Free | 1 |
| Hank | 2 |
| Ivy | 1 |
| Ivy Wang | 2 |
| Jeff | 45 |
| Jenny | 15 |
| Jessie | 2 |
| Kyle | 3 |
| Leah | 1 |
| Lisa | 1 |
| Logan | 1 |
| Luke | 2 |
| Magi | 33 |
| Roy | 1 |
| Sally | 41 |
| Serena | 2 |
| Simon | 2 |
| Sophie | 42 |
| Tina | 2 |
| Waylon | 15 |
| Wheat | 1 |
| William | 121 |
| Xiaolu | 5 |
| Ziyi | 8 |
| Grand Total | 435 |

`Closed OP!R2:S22`（行 = Function）：

| Function | COUNTUNIQUE of OP No. |
|---|---|
| 3PL | 51 |
| BPM | 46 |
| Capacity | 4 |
| Dashboard | 10 |
| ICQA | 33 |
| Multi/Other | 9 |
| Packing | 33 |
| Picking | 25 |
| Pre-Receive | 10 |
| Put Away | 9 |
| PW Sorting | 3 |
| Receive | 27 |
| Replenish | 1 |
| Restock | 16 |
| RMA/VR | 3 |
| Setting | 5 |
| Tech | 75 |
| Trans | 78 |
| Grand Total | 435 |

## Closed OP 第 399–476 行改前改后（Q1，动手前写入）

规则（plan.md 第 1 节 Q1）：先在 M 右边插入 5 列 N 完成日期、O 确认截止时间、P 计划开始、Q 更新发布时间、R 10/13 Exp。

- 第 399–435 行（Closed OP 列序）：M 是日期的移到 Q；N 的备注移回 M；M 本来是文字的不动。J、K、L 不变。
- 第 436 行（697，Closed OP 列序，没有 M、N）不动。
- 第 437–476 行（OP List 列序）：K→J、L→K、N→L、M→O、J→R；原 O、P 是文字的移到 M，是日期的移到 Q（这 40 行里 O、P 都是文字，没有日期）。
- 执行方式：`batch_update` 的 `cutPaste`（PASTE_NORMAL）整格移动，保留单元格原值类型和格式；A–I 列不动。
- 长备注只写开头，用「…」表示后面原样保留。空格不写。

### 第 399–435 行

| 行 | # | 改前（M / N） | 改后（M / Q） |
|---|---|---|---|
| 399 | 671 | M 9/1/2026；N 下周发个版本 单独将需求1 拎出来OP-38236… | M 下周发个版本 单独将需求1 拎出来OP-38236…；Q 9/1/2026 |
| 400 | 685 | M 8/29/2026；N 29号上线 | M 29号上线；Q 8/29/2026 |
| 401 | 812 | M 9/5/2026；N 除picking app 两处外，其余jun | M 除picking app 两处外，其余jun；Q 9/5/2026 |
| 402 | 803 | M 9/5/2026；N 紧急需求优先做 | M 紧急需求优先做；Q 9/5/2026 |
| 403 | 808 | M 9/5/2026 | Q 9/5/2026 |
| 404 | 808 | 无 M、N | 不变 |
| 405 | 809 | 无 M、N | 不变 |
| 406 | 810 | 无 M、N | 不变 |
| 407 | 813 | 无 M、N | 不变 |
| 408 | 804 | M 9/2/2026 | Q 9/2/2026 |
| 409 | 811 | M 9/5/2026 | Q 9/5/2026 |
| 410 | 809 | N 美化前端页面，修改分页，排序，权限问题 | M 美化前端页面，修改分页，排序，权限问题 |
| 411 | 810 | M 9/19/2026；N https://docs.google.com/spreadsheets/d/1cDADz… | M https://docs.google.com/spreadsheets/d/1cDADz…；Q 9/19/2026 |
| 412 | 805 | 无 M、N | 不变 |
| 413 | 815 | M New Add ON（文字） | 不变 |
| 414 | 807 | M 9/19/2026；N 已完成 | M 已完成；Q 9/19/2026 |
| 415 | 680 | M 8/26/2026；N 现阶段还在稳步的测试中… | M 现阶段还在稳步的测试中…；Q 8/26/2026 |
| 416 | 806 | 无 M、N | 不变 |
| 417 | 602 | N WMS重构版本之后再次评估，暂时hold | M WMS重构版本之后再次评估，暂时hold |
| 418 | 330 | N WMS重构版本之后再次评估，暂时hold | M WMS重构版本之后再次评估，暂时hold |
| 419 | 672 | M 9/8/2026；N 下周发版本 有app 更新… | M 下周发版本 有app 更新…；Q 9/8/2026 |
| 420 | 815 | 无 M、N | 不变 |
| 421 | 333 | 无 M、N | 不变 |
| 422 | 808 | M 9/23/2026 | Q 9/23/2026 |
| 423 | 819 | M 9/28/2026 | Q 9/28/2026 |
| 424 | 818 | M 9/28/2026 | Q 9/28/2026 |
| 425 | 817 | M 9/28/2026；N New Add ON 发布时，还有TPX物流渠道号未提供… | M New Add ON 发布时，还有TPX物流渠道号未提供…；Q 9/28/2026 |
| 426 | 821 | M 9/28/2026 | Q 9/28/2026 |
| 427 | 668 | M 9/28/2026；N 有延迟 与OP-28056部分内容可以一起上线… | M 有延迟 与OP-28056部分内容可以一起上线…；Q 9/28/2026 |
| 428 | 679 | N 资源紧张, Aiden 已休假， Luke 接手重新上线 | M 资源紧张, Aiden 已休假， Luke 接手重新上线 |
| 429 | 821 | 无 M、N | 不变 |
| 430 | 829 | M 10/10/2026；N 已发布 | M 已发布；Q 10/10/2026 |
| 431 | （空） | 无 M、N | 不变 |
| 432 | （空） | 无 M、N | 不变 |
| 433 | 825 | M 10/13/2026 | Q 10/13/2026 |
| 434 | 826 | M 10/9/2026 | Q 10/9/2026 |
| 435 | 823 | M 10/8/2026 | Q 10/8/2026 |

### 第 437–476 行

| 行 | # | 改前（J–P，OP List 列序） | 改后（J–R，Closed OP 列序） |
|---|---|---|---|
| 437 | 827 | J 10/15/2026；K William；M 10/14/2026；N 10/14/2026 | J William；L 10/14/2026；O 10/14/2026；R 10/15/2026 |
| 438 | 822 | J 10/30/2026；K Luke；M 10/10/2026；O 功能已经上线 | J Luke；M 功能已经上线；O 10/10/2026；R 10/30/2026 |
| 439 | 820 | K William/Jun；M 9/28/2026；N 9/29/2026 | J William/Jun；L 9/29/2026；O 9/28/2026 |
| 440 | 824 | K nikki；L 2；M 10/14/2026；N 10/14/2026 | J nikki；K 2；L 10/14/2026；O 10/14/2026 |
| 441 | 828 | K william；N 10/16/2026；O 核心功能已发布 ，缺少central端的过滤… | J william；L 10/16/2026；M 核心功能已发布 ，缺少central端的过滤… |
| 442 | 830 | K nikki；M 10/15/2026；N 10/15/2026 | J nikki；L 10/15/2026；O 10/15/2026 |
| 443 | 667 | J 10/30/2026；K james；M 8/28/2026；N 10/19/2026；O 这个是数据清理，已和Claire 商量… | J james；L 10/19/2026；M 这个是数据清理，已和Claire 商量…；O 8/28/2026；R 10/30/2026 |
| 444 | 836 | K Chris；M 10/24/2026 | J Chris；O 10/24/2026 |
| 445 | 835 | K Luke；M 10/24/2026 | J Luke；O 10/24/2026 |
| 446 | 834 | K Luke；M 10/24/2026 | J Luke；O 10/24/2026 |
| 447 | 835 | K Chris；M 10/29/2026 | J Chris；O 10/29/2026 |
| 448 | 829 | K Jun；M 10/28/2026 | J Jun；O 10/28/2026 |
| 449 | 830 | K Jun；M 10/28/2026 | J Jun；O 10/28/2026 |
| 450 | 836 | K Chris；L 2；M 10/27/2026 | J Chris；K 2；O 10/27/2026 |
| 451 | 845 | K Chris；L 1；M 10/31/2026；O New Add ON | J Chris；K 1；M New Add ON；O 10/31/2026 |
| 452 | 844 | J 10/30/2026；K Chris；L 1；M 11/12/2026 | J Chris；K 1；O 11/12/2026；R 10/30/2026 |
| 453 | 838 | J 10/30/2026；K Luke；M 10/30/2026 | J Luke；O 10/30/2026；R 10/30/2026 |
| 454 | 839 | J 10/30/2026；K Luke；M 10/29/2026 | J Luke；O 10/29/2026；R 10/30/2026 |
| 455 | 840 | J 10/30/2026；K Luke；M 10/29/2026 | J Luke；O 10/29/2026；R 10/30/2026 |
| 456 | 841 | J 10/30/2026；K Luke；M 10/29/2026 | J Luke；O 10/29/2026；R 10/30/2026 |
| 457 | 842 | J 10/30/2026；K Luke；M 10/30/2026 | J Luke；O 10/30/2026；R 10/30/2026 |
| 458 | 843 | J 10/14/2026；K Luke；M 10/14/2026 | J Luke；O 10/14/2026；R 10/14/2026 |
| 459 | 561 | J 10/30/2026；K Chris；L 1；M 10/31/2026；O 11月1号时需要完成 | J Chris；K 1；M 11月1号时需要完成；O 10/31/2026；R 10/30/2026 |
| 460 | 837 | J 11/4/2026；K Luke；L 4；M 10/31/2026 | J Luke；K 4；O 10/31/2026；R 11/4/2026 |
| 461 | 831 | J 10/17/2026；K Luke；L 5；M 10/20/2026 | J Luke；K 5；O 10/20/2026；R 10/17/2026 |
| 462 | 832 | J 10/21/2026；K Luke；L 1；M 10/21/2026 | J Luke；K 1；O 10/21/2026；R 10/21/2026 |
| 463 | 811 | J 11/9/2026；K Chris；L 4；M ？？？；O 暂没资源，11月19号之后排资源去沟通 | J Chris；K 4；M 暂没资源，11月19号之后排资源去沟通；O ？？？；R 11/9/2026 |
| 464 | 829 | K James | J James |
| 465 | 693 | K Jun；M 11/6/2026 | J Jun；O 11/6/2026 |
| 466 | 692 | K Jun；M 11/4/2026 | J Jun；O 11/4/2026 |
| 467 | 838 | K Chris；L 4；M 11/11/2026 | J Chris；K 4；O 11/11/2026 |
| 468 | 839 | K Chris；L 3；M 11/7/2026 | J Chris；K 3；O 11/7/2026 |
| 469 | 835 | J 11/7/2026；K Chris；L 5 | J Chris；K 5；R 11/7/2026 |
| 470 | 691 | J 11/16/2026；K 全组；N 11/19/2026 | J 全组；L 11/19/2026；R 11/16/2026 |
| 471 | 840 | K Chris；L 0.5 | J Chris；K 0.5 |
| 472 | 838 | K Perry；L 10；N 11/21/2026 | J Perry；K 10；L 11/21/2026 |
| 473 | 842 | K Luke；M 11/20/2026；N 11/28/2026 | J Luke；L 11/28/2026；O 11/20/2026 |
| 474 | 841 | K Chris；L 0.5 | J Chris；K 0.5 |
| 475 | 696 | J 11/9/2026；K Luke；L 5；M 11/10/2026；N 11/28/2026；P 已完成 | J Luke；K 5；L 11/28/2026；M 已完成；O 11/10/2026；R 11/9/2026 |
| 476 | 839 | K Luke；L 1；M 11/11/2026；N 11/16/2026 | J Luke；K 1；L 11/16/2026；O 11/11/2026 |

说明：plan.md Digest 里写的「第 474 行 P = 已完成」「第 466 行 M = ？？？」按实际读数分别是第 475 行（696）和第 463 行（811），行号以本表为准。

## 对照表

| # | 决策或要求 | 设计章节 | 在测试副本上做了什么 | 证据 | 结论 | FEAT |
|---|---|---|---|---|---|---|
| D1 | 数据留在 Google Sheet，Apps Script 网页应用看板，可写回 | §4 | 看板读测试副本 OP List / Closed OP 和辅助表格，部署「Ops Board 测试」更新到版本 6 | /dev、/exec 都能打开，页头中国时间说明 + William He 管理员，console 无 error（FEAT-003/F3-dev-01.png、F3-exec-01.png） | 读取部分通过；写回待 FEAT-004 | 003、004 |
| D2 | 只排 Developing，Priority 从高到低；每天、管理员按钮、看板操作后排序 | §10 | Sorting.js `sortDevelopment_`：只排 Developing；Priority 降序，没有数字 Priority 的放最后并保持原来的相对顺序，同优先级按添加日期升序（R4），没有名称的 357 留在区尾；用 `moveRows` 移整行，只移动不在「最长有序子序列」里的行。经 /dev 调 `runSortNow`（来源 = 维护）。每天 07:00 的 `dailyJob` 调同一个函数（触发器证据见「T1 编辑触发器、每日任务和编辑者邮箱」行）；看板操作后排序在 FEAT-004 接 | `runSortNow` 返回：`moved` = 848（第 14 → 10 位）、847（13 → 12）、853（63 → 15）、836（26 → 29），`movedIn` = 853（第 106 行 → 第 67 行），`developingCount: 63`<br>`OP List!A5:D67` 改后 D 列依次 96、93、92、90、90、89、88、86、84、83、82、82、81、80、75、74、72、70、68、66、64、62、60、58、56、52、50、50、50、50（第 5–34 行），之后 33 行 Priority 为空（第 35–67 行，689 … 321，顺序和排序前相同），第 68 行是 357、第 69 行是 Waiting Pool。数字不递增，空的都在最后<br>同优先级按添加日期：90 = 687（7/3/2026）、843（11/24/2026）；82 = 657（4/28/2026）、847（11/27/2026）；50 = 420（5/6/2025）、666（5/19/2026）、836（11/6/2026）、837（添加日期为空，排在 50 的最后）<br>`OP List!A1:A3` 改后：A2 = Adhoc，第 3 行空（Adhoc 不排）；`OP List!A69:A99` 改后：Waiting Pool、677、620、609、478、252、414、421、175、333、365、366、367、324、258、427、461、507、307、290、340、256、318、105、69、170、167、118、169、393、新增/未排优先级，和排序前的顺序一致<br>F 列链接保留：848 从第 18 行移到第 14 行后，`OP List!F14` 读 grid data：`OP-40946`，`textFormat.link.uri` = https://openproject.yamibuy.net/projects/tech-team/work_packages/40946/activity?<br>变更日志第 7–10 行：`2026-11-30 19:35:53 \| william.he@yamibuy.com \| 848 \| Developing 顺序 \| 第 14 位 \| 第 10 位 \| 维护 \| Priority 从高到低排序（D2、R4）`，847、853、836 同格式各一行 | 通过（看板操作后排序在 FEAT-004 补测；dailyJob 定时运行见触发器证据） | 002、004 |
| D3 | 新增区填了 Priority 后排序时移入 Developing | §10 | 用 MCP 在新增区第 106 行写 `[TEST] 新增区移入测试`（Function Tech、Priority 75、Project Owner William、2.待确认、添加日期 11/30/2026），`runNumberingNow` 编号 853，再 `runSortNow` | 改前 `OP List!A106:H106` = （空）/ Tech / [TEST] 新增区移入测试 / 75 / William / （空）/ 2.待确认 / 11/30/2026；`runNumberingNow` 返回 `{number: 853, row: 106, section: NEW}`，计数器 853<br>改后 `OP List!A19:H19` = 853 / Tech / [TEST] 新增区移入测试 / 75 / William / （空）/ 2.待确认 / 11/30/2026，位于 80（846）和 74（445）之间<br>改后 `OP List!A99:H106`：新增区标题、表头、684、834、850、851、852、849，不再有 853<br>变更日志第 5 行 `… \| 853 \| 编号 \|  \| 853 \| 维护 \| 自动编号（D21）`；第 6 行 `2026-11-30 19:35:53 \| william.he@yamibuy.com \| 853 \| 分区 \| 新增/未排优先级 \| Developing \| 维护 \| 新增区填了 Priority，移入 Developing（D3）` | 通过 | 002 |
| D4 | 6.已完成 立即归档到 Closed OP | §10 | 准备：MCP 在 Developing 末尾（357 之前）插入 4 行、Adhoc 标题下插入 1 行，写 `[TEST]` 行；F 列用 `textFormatRuns` 写带链接的测试 OP 号 OP-99901、OP-99902；`runNumberingNow` 编号 854–858。验证：Playwright 在测试副本网页里选中 `OP List!G69`（855 `[TEST] 归档-完成`），输入 `6.已完成` 回车（Sheets API 写入不触发 onEdit）。Archive.js `archiveRow_` 按表头映射到 Closed OP A–R，完成日期写中国时间当天，F 列复制富文本，追加到 A–R 最后一个非空行（476）的下一行，再删原行 | 改前 `OP List!A69:H69` = 855 / Tech / [TEST] 归档-完成 / （空）/ William / OP-99901 / 4.开发中 / 11/30/2026；`Closed OP!A476` 是最后一行（839）<br>改后 `OP List!A69` = 856（855 那一行已删除）<br>改后 `Closed OP!A477:N477` = 855 / Tech / [TEST] 归档-完成 / （空）/ William / OP-99901 / 6.已完成 / 11/30/2026 / … / N 完成日期 12/1/2026（编辑时中国时间 2026-12-01 04:07）；`Closed OP!S475:S480` 为空，没写到透视表区域<br>`Closed OP!F477` grid data：`OP-99901`，`textFormat.link.uri` = https://openproject.yamibuy.net/projects/tech-team/work_packages/99901/activity（链接保留）<br>透视表改后：`Closed OP!T2:U34` William 121 → 122、Grand Total 435 → 436；`W2:X22` Tech 75 → 76、Grand Total 435 → 436，其他分组不变<br>变更日志第 18–20 行：`2026-12-01 04:07:52 \| william.he@yamibuy.com \| 855 \| Status \| 4.开发中 \| 6.已完成 \| 表格 \|`；`2026-12-01 04:07:58 \| william.he@yamibuy.com \| 855 \| 归档 \| OP List / Developing \| Closed OP 第 477 行 \| 表格 \| 状态为已完成或已取消，归档到 Closed OP（D4、R1）：6.已完成`；`… \| 855 \| 完成日期 \|  \| 2026-12-01 \| 表格 \| …`<br>执行记录（编辑器「脚本执行」页，浏览器时区 UTC-5）：`onSourceEdit \| 触发器 \| 2026年11月30日 15:07:50 \| 9.03 秒 \| 已完成` | 表格入口通过；看板拖动归档在 FEAT-004 | 002、004 |
| D5 | 8.已合并 不动 | §3.1 | Playwright 在网页里把 `OP List!G70`（858 `[TEST] 已合并不动`）改成 `8.已合并`。Triggers.js `applyStatusEdits_` 只对 6/7（归档）和 9（移动）动作，8 只记日志 | 改前 `OP List!A70:G70` = 858 / … / 4.开发中；改后 858 仍在第 70 行，G70 = 8.已合并（857、854 移走后它在第 68 行，仍在 Developing、357 之上）<br>Closed OP 没有新增 858；变更日志只有一行 `2026-12-01 04:10:25 \| william.he@yamibuy.com \| 858 \| Status \| 4.开发中 \| 8.已合并 \| 表格 \|`，没有分区或归档日志<br>执行记录：`onSourceEdit \| 2026年11月30日 15:10:23 \| 5.471 秒 \| 已完成` | 通过 | 002 |
| D6 | 9.Hold 自动移到 Waiting Pool | §10 | Playwright 在网页里把 `OP List!G69`（857 `[TEST] Hold-Developing`）、`OP List!G3`（854 `[TEST] Hold-Adhoc`，在 Adhoc 区）分别改成 `9.Hold`。Archive.js `moveToWaitingPool_` 用 `moveRows` 移到 Waiting Pool 标题下第一行 | 857：改前在 Developing 第 69 行；改后 Waiting Pool 标题在第 71 行，857 在第 72 行（标题下第一行）<br>854：改前在 Adhoc 第 3 行；改后 `OP List!A2:A4` = Adhoc、（空）、Developing（Adhoc 恢复成原来的空行布局），`OP List!A70:A73` = Waiting Pool、854、857、677，854 在标题下第一行<br>变更日志第 25–28 行：`2026-12-01 04:11:50 \| william.he@yamibuy.com \| 857 \| Status \| 4.开发中 \| 9.Hold \| 表格 \|`；`2026-12-01 04:11:52 \| … \| 857 \| 分区 \| Developing \| Waiting Pool \| 表格 \| 状态为 9.Hold，移到 Waiting Pool（D6）`；`2026-12-01 04:13:45 \| … \| 854 \| Status \| 4.开发中 \| 9.Hold \| 表格 \|`；`2026-12-01 04:13:48 \| … \| 854 \| 分区 \| Adhoc \| Waiting Pool \| 表格 \| 状态为 9.Hold，移到 Waiting Pool（D6）`<br>执行记录：`onSourceEdit \| 15:11:48 \| 5.692 秒 \| 已完成`、`onSourceEdit \| 15:13:44 \| 4.747 秒 \| 已完成` | 表格入口通过（含 Adhoc 区）；看板拖动在 FEAT-004 | 002、004 |
| D7 | 人天 = 每人投入天数之和，可逐人设置 | §6 | 860 [TEST] 多人排期测试：Jun 10 / Luke 5 / Nikki 3 | `OP List!K24:N24` = Jun/Luke/Nikki、18、计划开始 12/1，三格批注；排期明细 3 行；拖动后日志第 48 行；见 FEAT-004-findings.md 第 5 条 | 通过 | 004 |
| D8 | 插单预留 20%；技术工作放 OP List（Function = Tech） | §3.3 | [TEST] Adhoc 挤占（867，Nikki 3 天）+ 860 + 868 | Nikki 12/15 周：可用 6、排期 8 = 133%，Adhoc 3 > 预留 1.2，列出被挤 P10 的 868（F5-squeeze-01.png） | 通过 | 005 |
| D9 | 看板权限：技术改日期状态负责人，业务只改自己需求的确认截止，William 管理员 | §9 | `配置!D2` 临时改技术 / 业务，google.script.run 直接调越权接口 | 技术、业务越权全部 FORBIDDEN；业务改 860（William）确认截止成功、861（Claire）FORBIDDEN；截图 FEAT-004/F4-role-tech-01、F4-role-biz-01；见 FEAT-004-findings.md 第 1、2 条<br>第三轮（ux3）权限矩阵新增 `EDIT_ARCHIVED`、`REOPEN_ARCHIVED`，人员与权限、显示范围走 `EDIT_CONFIG`，都只有管理员（设计 §9）；技术、业务直接调 `apiSavePeople`、`apiSaveViewSettings`、`apiSaveArchived`、`apiReopenArchived` 应返回无权限，验证见 `workflow-ux3/test-report.md` T9 | 通过 | 004 |
| D10 | 确认分界：确认前不给承诺 ETA | §3.1 | 1/2 状态只画确认截止菱形和发布旗标；「没有 ETA」只查 3/4/5 | 风险清单「没有 ETA」只有 840（4.开发中，无 ETA）；状态 2 的 127、40、503 等不进这一组（F3-risk-01.png） | 通过 | 003 |
| D11 | ETA 不分等级；未确认虚线、已确认实线 | §3.1 | 修复：vis 自带 .vis-item.vis-range 把虚线改回实线，样式前加 .vis-timeline 提高优先级 | 计算样式 bar-solid:solid ×5、bar-grey:solid ×1（灰底，496 8.已合并）、bar-dashed:dashed ×1。测试副本当前没有 1/2 状态的时间段，虚线是在页面内存里把 OP-37122 临时改成 2.待确认后截的（F3-style-sim-01.png、F3-style-sim-02-zoom.png），没改表格 | 通过 | 003 |
| D12 | 确认逾期自动顺延、开发逾期标红、管理员可修改 | §3.2 | 871 顺延 2 天、状态改 3 后停止、管理员改 1 天；872 开发逾期 | 见 FEAT-005-findings 第 3、4 条（F5-delay-override-01/02.png） | 通过 | 005 |
| D13 | 工作日周二到周六，周日周一默认不显示，日历可标记 | §7 | hiddenDates 按窗口逐周生成 | 默认横轴「二 24…六 28、二 1…」；勾「显示全部日期」后出现「日 29、一 30、日 6」，取消后恢复（F3-show-all-dates-01.png）。日历标记待 FEAT-005<br>第三轮（ux3，U10）：管理员单击日期表头弹出标记菜单，表头显示「假」「班」「加」「请」「?」；第 1 轮冒烟（v21）点表头出现菜单（放假、调休上班、待定、加班、请假、打开日历），没有保存；修正了 vis 表头 xss 过滤去掉 span 的 class / title 的问题（`js_week_grid.html` `restoreAxisLabelMarkup`）。完整验证见 `workflow-ux3/test-report.md` T6 | 显示部分通过 | 003、005 |
| D14 | William 不计入产能，可添加自己的工作 | §3.3 | 管理员用看板新增 860、863、864（Project Owner William）；排期明细人员下拉含管理员 | 日志第 31–32、52–57 行；不计入产能的负载部分待 FEAT-005 | 添加部分通过 | 004、005 |
| D15 | 时间轴可左右滚动，不限于 4 周 | §8.1 | Shift + 滚轮、拖动、上一周 / 下一周、季度 | Shift + 滚轮后窗口 12/1–12/12 → 12/29–1/16；季度 12/1–2/27（F3-scroll-01.png、F3-zoom-quarter-01.png） | 通过 | 003 |
| D16 | 新增工作双向同步，看板不存副本 | §8.5 | 每次 apiGetBoardData 现读表格，前端只存视图设置 | 表格侧读取：看板显示的 16 条与 OP List 当前内容一致（见 FEAT-003-findings.md 第 1 条）。看板写入待 FEAT-004 | 表格侧通过 | 003、004 |
| D17 | 只显示周期内的工作 | §8.0 | debugBoardSummary 列出每条规则命中的编号 | 规则 2 命中 12 条、规则 3 命中 8 条、规则 4 命中 496、规则 1/5 为空，Closed OP 近期 855、856；和 MCP 读出的 OP List 逐条核对一致；844（ETA 11/28）只因规则 3 显示；396、121、692、693、802（ETA 12/31）在周期外不显示（FEAT-003/debugBoardSummary 结果写在 findings） | 通过 | 003 |
| D18 | Adhoc 始终显示、标红、提醒管理员 | §8.6 | Adhoc 标签红底、排在泳道最前 | 测试副本 Adhoc 区为空，在页面内存里把 OP-41110 临时标成 Adhoc 后截图：红色「Adhoc」标签，Perry 泳道里排到 OP-40785 前面（F3-style-sim-01.png）。提醒管理员待 FEAT-005 | 显示部分通过 | 003、005 |
| D19 | 日期按中国时间；「计划开始」列在确认截止时间和预计发布时间之间 | §3.2、§5.1 | OP List 在 M、N 之间插入一列，N1 写「计划开始」；appsscript.json timeZone = Asia/Shanghai；辅助表格时区设为 Asia/Shanghai（API 新建后为空）；Closed OP 也加了「计划开始」（P 列） | `OP List!K1:P1` 改后：Tech Owner、人天、确认截止时间、计划开始、预计发布时间、更新发布时间<br>`OP List!N99` 改后为空（新增区表头行）<br>ping 返回：`scriptTimeZone: Asia/Shanghai`、`sourceTimeZone: America/Los_Angeles`、`chinaNow: 2026-11-30 19:07:56` | 通过（看板表头说明在 FEAT-003 验证） | 001 |
| D20 | Waiting Pool 不自动移回，排进周期的提醒管理员 | §10、§8.6 | 管理员「移回 Developing」：857 改成 2.待确认后移回 | 9.Hold 时拒绝（INVALID）；移回后 `OP List!A66` = 857，日志第 80 行；提醒部分待 FEAT-005 | 移回通过 | 004、005 |
| D21 | A 列编号由脚本按 max + 1 生成，两个入口同一计数器 | §10 | 配置页参数「编号计数器」= 849（6649、6648 改成 649、648 后两页最大编号是 849，第 105 行 849）；OP List 旧的 `=max(A:A)+1`（插列后在 S1）已清空 | `配置!I8:J8` = 编号计数器 / 849<br>ping 返回 `params.编号计数器: 849`<br>`OP List!R1:S1` 改前 `New No.  →→→` / `=max(A:A)+1`（值 850），改后都为空<br>FEAT-002：Numbering.js 计数器 = max(配置页计数器, OP List 最大编号, Closed OP 最大编号)，发号 +1 写回配置页，在脚本锁里做。`debugSnapshot` 返回 `counter: {config: 849, opListMax: 849, closedOpMax: 845}`<br>`runNumberingNow` 返回 `assigned` = 850（第 102 行 Tranship - QC 数量锁定）、851（第 103 行 统一优化 picking OOS 流程…）、852（第 104 行 Gofo Onboard），`counter: 852`<br>`OP List!A102:C104` 改前 A 列 3 格为空，改后 850 / CD/TS / Tranship - QC 数量锁定；851 / Picking / 统一优化 picking OOS 流程为 group batch OOS 的方式：输入实际拣货数量；852 / Trans / Gofo Onboard<br>`配置!I8:J8` 改后 编号计数器 / 852；再给 `[TEST] 新增区移入测试` 编号后为 853<br>变更日志第 2–4 行：`2026-11-30 19:34:42 \| william.he@yamibuy.com \| 850 \| 编号 \|  \| 850 \| 维护 \| 自动编号（D21）`，851、852 同格式<br>第三轮（ux3，D24、R30）：「重新打开」归档需求保留原编号，不调计数器、不发新号（`ArchivedWrite.js` `reopenArchivedLocked_`），验证见 `workflow-ux3/test-report.md` T7（计数器前后不变） | 维护入口通过；表格入口（编辑触发器）见 B1；看板入口在 FEAT-004 | 001、002、004 |
| D22 | 周期 = 本周（周二）起 4 周，滚动 | §8.0 | WorkCalendar 按中国日期算本周 | debugBoardSummary cycle = 2026-12-01 至 2026-12-26（weeks 4，today 2026-12-01）；页头「周期 12/1–12/26」；例会视图 W1 12/1–12/5 … W4 12/22–12/26 | 通过 | 003 |
| D23 | 铃铛 + 汇总邮件，频率可设，默认每周二 09:00 | §8.6 | 设置面板改频率；runDigestNow(true) 和 digestTick 各发一封 | Gmail message id 1a23063258f9b25d（14:55）；关闭后 digestTick 返回 off；最后恢复每周、周二、9 点（F5-settings-01.png） | 通过 | 005 |
| B1 | 编号 | §10 | 维护入口见 D21。表格入口：Playwright 在测试副本网页里选中新增区末尾的空行 `OP List!C112`，输入 `[TEST] 表格入口编号测试` 回车；onSourceEdit 发现 Project Name 列被改，调 `assignMissingNumbers_` | 运行前 `配置!I8:J8` 编号计数器 = 858<br>改后 `OP List!A112:C112` = 859 /（空）/ [TEST] 表格入口编号测试（N + 1）；`配置!I8:J8` = 859<br>变更日志第 16–17 行：`2026-12-01 04:06:46 \| william.he@yamibuy.com \|  \| Project Name \|  \| [TEST] 表格入口编号测试 \| 表格 \|`（这一行记在编号之前，编号列为空）；`2026-12-01 04:06:51 \| william.he@yamibuy.com \| 859 \| 编号 \|  \| 859 \| 表格 \| 自动编号（D21）`<br>执行记录：`onSourceEdit \| 触发器 \| 2026年11月30日 15:06:44 \| 8.549 秒 \| 已完成` | 维护入口和表格入口通过；看板入口在 FEAT-004 | 002、004 |
| B2 | 排序 | §10 | 见 D2 | 见 D2 | 通过 | 002 |
| B3 | 新增区移入 | §10 | 见 D3 | 见 D3 | 通过 | 002 |
| B4 | 归档 | §10 | 见 D4、P1 | 见 D4、P1 | 表格入口通过；看板入口在 FEAT-004 | 002、004 |
| B5 | 移动 Hold | §10 | 见 D6 | 见 D6 | 表格入口通过；看板入口在 FEAT-004 | 002、004 |
| B6 | Adhoc 识别和提醒 | §8.6、§10 | 表格输入 873 实时出现；867 由 apiAddItem 加入（不触发 onEdit），runDailyJobNow 兜底出现；Waiting Pool 874 周期内有提醒，875 周期外没有 | 提醒页第 2–4 行；铃铛 3→2→1（F5-bell-01/02.png）；技术角色看不到铃铛（F5-bell-tech-hidden.png） | 通过 | 003、005 |
| B7 | 两个入口的新增双向同步 | §8.5 | | | 未测（FEAT-004） | 004 |
| B8 | 写回冲突 | §11 | | | 未测（FEAT-004） | 004 |
| B9 | 三种角色 | §9 | | | 未测（FEAT-004） | 004 |
| B10 | 多人排期明细 | §6 | | | 未测（FEAT-004） | 004 |
| B11 | 工作日历五种类型 | §7 | 12/22–23 放假、12/13 调休上班、12/7 Perry 加班、12/9 Luke 请假、1/1 待定 | 工作日历页 6 行；斜纹、上班列、「?」见 F5-calendar-01/02.png | 通过 | 005 |
| B12 | 确认逾期顺延和管理员修改 | §3.2 | 同 D12 | 同 D12 | 通过 | 005 |
| B13 | 负载和 20% 预留 | §3.3 | 同 D8，另有 865（90% 黄）、866（120% 红）、869（James） | debugLoad 与手算对照见 FEAT-005-findings 第 2 条（F5-load-01.png） | 通过 | 005 |
| B14 | 邮件频率和实际收到 | §8.6 | 同 D23 | 同 D23；收件人只有 william.he@yamibuy.com | 通过 | 005 |
| B15 | 时间轴滚动 / 缩放 / 越界标记 | §8.1 | 修复：2 周 / 8 周 / 季度在今天可见时从本周起算 | 2 周 12/1–12/12、4 周 11/17–12/12、8 周 12/1–1/23、季度 12/1–2/27；Ctrl + 滚轮 11/17–12/12 → 11/18–12/10；今天 / 下一周 / 上一周各移 7 天；越界「◀ 11/26 起」「12/9 ▶」，点左侧标记窗口跳到 11/24–12/5（OP-40785 11/26–12/3 加前后 2 天）（F3-zoom-*.png、F3-scroll-edge-01.png、F3-edge-jump-01.png） | 通过 | 003 |
| P1 | 7.已取消 同 6.已完成 归档（preflight 第 9 题，R1） | §10 | Playwright 在网页里把 `OP List!G69`（856 `[TEST] 归档-取消`，855 归档后上移到这一行）改成 `7.已取消`。`ARCHIVE_STATUS_KINDS` 包含已完成和已取消，走同一个 `archiveRow_` | 改后 `Closed OP!A478:N478` = 856 / Tech / [TEST] 归档-取消 / （空）/ William / OP-99902 / 7.已取消 / 11/30/2026 / … / N 完成日期 12/1/2026；OP List 里不再有 856<br>`Closed OP!F478` grid data：`OP-99902`，`textFormat.link.uri` = https://openproject.yamibuy.net/projects/tech-team/work_packages/99902/activity<br>透视表只按 5/6.已完成 统计：归档两条后 Grand Total 只 +1（435 → 436，来自 855 的 OP-99901），7.已取消 的 OP-99902 没有计入<br>变更日志第 21–23 行：`2026-12-01 04:08:56 \| … \| 856 \| Status \| 4.开发中 \| 7.已取消 \| 表格 \|`；`2026-12-01 04:09:01 \| … \| 856 \| 归档 \| OP List / Developing \| Closed OP 第 478 行 \| 表格 \| …：7.已取消`；`… \| 856 \| 完成日期 \|  \| 2026-12-01 \| 表格 \| …`<br>执行记录：`onSourceEdit \| 15:08:54 \| 7.354 秒 \| 已完成` | 通过 | 002 |
| P2 | 批量处理终态（preflight 第 10 题） | §10 | Archive.js `processBatchTerminal_`：列出所有分区里已是 6/7 的行（归档）和不在 Waiting Pool 的 9.Hold（移动）；`runBatchTerminal(dryRun)` 只有明确传 false 才执行，其他一律预览。FEAT-002 只运行了预览 | `runBatchTerminal(true)`（排序之后运行）返回 `dryRun: true`，`archive` = 845（Developing 第 6 行，6.已完成）、848（第 14 行）、847（第 16 行）、846（第 18 行），`hold` = 499（Developing 第 65 行，9.Hold）。496（8.已合并）不在清单里<br>预览前后各跑一次 `debugSnapshot`，按键排序后序列化逐字比较：相同（`sameSnapshot: true`）<br>变更日志预览前后都是 10 行（表头 + 9 条），预览没有写日志 | 预览通过；实际执行在 FEAT-004 管理员按钮 | 002、004 |
| P3 | 忽略无名称行（preflight 第 11 题，R20） | §5.1 | SheetModel.js：没有 Project Name 的行不算需求，不编号、不排序、不进数据问题；排序时这些行留在区尾 | `debugSnapshot` 返回 `ignoredRows` = `{row: 67, section: Developing, a: 357}`、`{row: 97, section: Waiting Pool, a: 393}`（排序前的行号）；`requirementCount: 96`（Developing 62、Waiting Pool 28、新增区 6、Adhoc 0）<br>`runNumberingNow` 没有给 357、393 所在行编号（它们 A 列本来就有值，也没有名称）<br>排序后 357 在第 68 行，仍是 Developing 区最后一行 | 通过 | 002 |
| P4 | 人名匹配（preflight 第 1 题，R8） | §5.2 | Config.js `buildPersonLookup_`、`matchPersonName_`：名、全名、邮箱前缀、全名第一个词、邮箱前缀点号前的部分都认，去空格、忽略大小写；同名多人时默认取技术角色并标「同名默认」 | `debugSnapshot` 返回 `unknownPersons: []`（OP List 的 Project Owner、Tech Owner 都能识别，包括 `nikki`、`Eaven `、`Chris Li`、`Wheat`）<br>`sameNameDefaults` = 845、670、840 的 Tech Owner `Chris` → `Chris Li`（3 条，列进数据问题） | 表格模型部分通过；看板显示在 FEAT-003 | 002、003 |
| P5 | 域名限制（R7、Q7） | §4、§9 | 主人确认 @yami.com 账号可识别，不联系 Perry；Playwright 打开 /dev，用 google.script.run 调 debugIdentity（只读配置页） | `debugIdentity('perry.wang@yami.com')` → `{name: Perry Wang, role: 技术, inConfig: true}`<br>`debugIdentity('perry.wang@yamibuy.com')` → `{name: Perry Wang, role: 技术, inConfig: true}`<br>`debugIdentity('perry.wang@gmail.com')` → `{name: '', role: 无权限, inConfig: false}`<br>`debugIdentity('someone@yamibuy.com')` → `{role: 只读, inConfig: false}`<br>`debugIdentity('chris.li@yamibuy.com')` → Chris Li / 技术；`debugIdentity('chris.peng@yamibuy.com')` → Chris Peng / 业务 | 通过（看板侧权限 FEAT-004 补测） | 001、004 |
| P6 | 无 OP 号（preflight 第 2 题） | §5.1 | SheetModel.js `extractOpNumbers_`：不区分大小写的 `OP[\s_-]*\d+` 找出一格里的全部 OP 号，统一成 `OP-数字`；找不到就是无 OP 号。数据问题分两类：OP No. 有内容但没有 OP 号（填了日期），和 OP No. 为空 | `debugSnapshot`（编号前）返回 `noOpNumber` = 690（第 36 行 `11/1/2026`）、696（第 49 行 `8/31/2026`）、694（第 50 行 `8/21/2026`）、693（第 51 行 `11/15/2026`）、692（第 52 行 `11/15/2026`）、798（第 57 行 `11/15/2026`）<br>`emptyOpNumber` = 684（第 100 行）、834（第 101 行）、第 103、104 行（编号前没有编号，之后是 851、852），都在新增区<br>`duplicateOpNumbers` = `{OP-31504: [802, 564]}`，没有其他重复；`duplicateNumbers: {}`<br>一格两个 OP 号的 573（`OP-36469\nOP-31836`）、609 能识别，没有被当成无 OP 号；801 `OP 38307`、686 `OP 36677` 也能识别<br>`badDates` = 第 103 行（851）BSA期望 `技术评估 1 周可完成`；`textPriorities` = 620、609 的 `Ad Hoc` | 表格模型部分通过；看板显示在 FEAT-003 | 002、003 |
| P7 | 不计入产能人员的泳道（Q5） | §3.3 | buildLanes_ 只给有排期的不计入产能人员建泳道 | 泳道 = Chris Li、Jun Qu、Luke Yang、Nikki Ma、Perry Wang（计入产能，Chris Li 0 项也显示）、James Wu（「临时投入」，688 发布 12/1、368 发布 12/15）、未分配；Aiden、William 周期内没有排期，不显示（F3-timeline-by-person-01.png）。负载部分待 FEAT-005 | 显示部分通过 | 003、005 |
| P8 | 缺人天或缺计划开始（Q3、R23） | §8.3 | 风险清单「缺人天或缺计划开始」写缺哪项、负载怎么计入 | 13 条：688、127、40、503、368、593 缺人天 + 缺计划开始、负载未计入；801、687、843、844、841、657 缺计划开始、负载按推算计入；840 缺计划开始、负载未计入（没有 ETA）。和 OP List 的 L、N、O 列逐条一致（F3-risk-01.png、F3-risk-02-bottom.png） | 通过 | 003 |
| P9 | Closed OP 列规范与透视表不变（Q1） | §5.1、§10 | 在 M 右边插入 5 列（insertDimension 列索引 13–17），N1–R1 写表头；第 399–476 行按上面「改前改后」表用 cutPaste 整格移动（保留原值类型和格式，A–I 不动）；历史行完成日期留空 | `Closed OP!A1:R1` 改后：#、Function、Project Name、Priority (100 MAX)、Product Manager、OP No.、Status、添加日期、BSA期望、Tech Owner、人天、预计发布、Comment、完成日期、确认截止时间、计划开始、更新发布时间、10/13 Exp<br>抽样 399（671）：L 8/28/2026、M 下周发个版本…、Q 9/1/2026<br>抽样 437（827）：J William、L 10/14/2026、O 10/14/2026、R 10/15/2026<br>抽样 463（811）：J Chris、K 4、M 暂没资源，11月19号之后排资源去沟通、O ？？？、R 11/9/2026<br>抽样 475（696）：J Luke、K 5、L 11/28/2026、M 已完成、O 11/10/2026、R 11/9/2026<br>`Closed OP!A399:U476` 读回：S、T、U 列全空，78 行和预先算好的改后值逐行一致<br>`Closed OP!T2:U34`：30 个 Product Manager 分组计数和改前 O2:P34 逐行一致，Grand Total 435<br>`Closed OP!W2:X22`：18 个 Function 分组计数和改前 R2:S22 逐行一致，Grand Total 435 | 通过 | 001 |
| P10 | 服务端访问控制（R22） | §4、§9 | Guard.js：assertNotProduction_、requireAdmin_、isRealEditEvent_；内部函数都以 _ 结尾；ping、debugIdentity 第一行 requireAdmin_()；Constants.js 有正式表 ID（只用于拦截）和邮件白名单 | 管理员身份经 /dev 调 ping、debugIdentity 返回 ok:true（activeUser = william.he@yamibuy.com）<br>非管理员越权调用的拒绝路径在 FEAT-004 用临时改角色验证 | 部分通过（管理员路径）；拒绝路径未测（FEAT-004） | 001、004 |
| P11 | P0 数据修正：Chirs、重复编号 840、6649/6648、R1/S1 旧编号公式（preflight 5.4，Q6） | §13 P0 | batch_update：E57 改值、A102 清空、插入「计划开始」列、R1/S1 清空；Closed OP A348/A349 改值。Closed OP E403、E413 的「Chirs」是历史数据，按 preflight 第 6 题不动（透视表「Chirs」分组 2 保留） | `OP List!E57` 改前 `Chirs`，改后 `Chris Li`<br>`OP List!A102` 改前 `840`（Tranship - QC 数量锁定），改后空；A103、A104 仍为空，等 FEAT-002 计数器编号<br>`OP List!R1:S1` 改前 `New No.  →→→` / `850`，改后空；T1 = 需求分析-->功能梳理-->…-->复读文档<br>`OP List` 合并：A2、A4 改后 startColumnIndex 0 – endColumnIndex 17（A:Q）<br>`Closed OP!A348:A349` 改前 `6649`、`6648`，改后 `649`、`648` | 通过 | 001 |
| P12 | 辅助表格和配置页（§5.2、preflight 5.5） | §5.2 | create_spreadsheet 建在 Drive 根目录，不共享；7 页表头按 plan.md 任务 3；配置页 25 人（姓名用名，Chris 两人写全名，邮箱小写，默认每周天数 5）；参数块 I–J 7 项 | `配置!A1:G1` = 姓名、全名、邮箱、角色、计入产能、默认每周天数、备注；`配置!I1:J1` = 参数名、值<br>`配置!I2:J8` = 插单预留比例 0.2、时区 Asia/Shanghai、周期周数 4、邮件频率 每周、发送星期 周二、发送时间 9、编号计数器 849<br>排期明细：编号、人员、开始、结束、投入天数、备注、更新人、更新时间；工作日历：日期、类型、人员、备注；变更日志：时间、操作人、编号、字段、旧值、新值、来源、原因；延期标注：编号、归属、顺延天数（覆盖值）、原因、修改人、时间；例会基线：基线日期、编号、状态、计划开始、预计发布、更新发布、Tech Owner；提醒：时间、类型、编号、内容、状态、处理人、处理时间、条件签名<br>ping 返回 `configPeopleCount: 25`、`roleCounts: {管理员: 1, 技术: 7, 业务: 17}`、`capacityPeople: [Chris Li, Jun Qu, Luke Yang, Nikki Ma, Perry Wang]` | 通过 | 001 |
| P13 | Apps Script 项目、推送、部署、运行方式 | §4 | 复用主人的「PD Project Dashboard」；manage_script_content（merge=false，整体替换原测试代码）推送 6 个文件；版本 2（快照）、部署「Ops Board 测试」版本 3；主人在编辑器授权弹窗点「允许」；run_script_function 不可用，改用 /dev + google.script.run | 静态检查：node --check 无 FAIL；.html 片段检查输出 OK（本 FEAT 还没有 .html）；行数 appsscript.json 19、Config.js 138、Constants.js 115、Guard.js 70、Maintenance.js 50、WebApp.js 70<br>`run_script_function(ping, dev_mode=true)` → HTTP 403「The caller does not have permission」<br>授权前编辑器运行 ping → 「Exception: 您没有调用 SpreadsheetApp.openById 的权限。所需权限：https://www.googleapis.com/auth/spreadsheets」<br>授权后 /dev 调 ping → `sourceTitle: [TEST] Ops Project List - Board 测试副本`、`sourceTimeZone: America/Los_Angeles`、`scriptTimeZone: Asia/Shanghai`、`configPeopleCount: 25`、`effectiveUser: william.he@yamibuy.com`<br>截图 `screenshots/F1-webapp-hello-01.png`（/exec）：已打开查看，卡片显示访问者邮箱 william.he@yamibuy.com、姓名 William He、角色 管理员，标题和「中国时间，周二至周六对应美国周一至周五」说明都在，布局居中整齐 | 通过 | 001 |

| M1 | 表格模型和变更日志（任务 5：按表头名读写、分区识别、状态归一、日期读取、按编号定位） | §4、§5.1、§5.2、§11 | SheetModel.js（表头去换行合并空格后按别名匹配，A 列表头为空 = 编号，Closed OP 的 #、Product Manager、预计发布按别名映射；分区按 A 列标题；跳过 A = No. 的新增区表头行；状态按 R2 完整文字归一；Priority 只认数字；日期按表格时区读成 yyyy-MM-dd，读不出的记为无法识别；按编号定位，多行就报「编号重复，请先在表格里修正」）；ChangeLog.js 追加日志（整块先设纯文本格式，旧值新值原样保存）；推送前三条静态检查通过 | 静态检查：`node --check` 12 个 .js 无 FAIL；.html 片段检查输出 OK（本 FEAT 没有 .html）；行数 Archive.js 189、ChangeLog.js 83、Config.js 210、Constants.js 392、Guard.js 96、Maintenance.js 194、Numbering.js 57、SheetModel.js 414、Sorting.js 162、Triggers.js 146、WebApp.js 70、appsscript.json 19<br>`debugSnapshot`（编号前）返回 `sections`：Adhoc `titleRow 2, endRow 3, requirementCount 0`；Developing `titleRow 4, endRow 67, requirementCount 62, firstRequirementRow 5, lastRequirementRow 66`；Waiting Pool `titleRow 68, endRow 97, requirementCount 28`；新增/未排优先级 `titleRow 98, headerRow 99, endRow 105, requirementCount 6`<br>`closedOp: {rows: 475, requirements: 475, lastDataRow: 476}`（A–R 最后一个非空行是第 476 行）<br>编辑器函数下拉框列出 Maintenance.gs 的 ping、debugIdentity、debugSnapshot、runNumberingNow、runSortNow、runBatchTerminal、installTriggers、listTriggers，和本地源码一致 | 通过 | 002 |
| T1 | 编辑触发器、每日任务和编辑者邮箱（任务 9，§10、§14，R11、R19、R22） | §10、§14 | 第一次在 /dev 调 `listTriggers`、`installTriggers` 报「您没有调用 ScriptApp.getProjectTriggers 的权限。所需权限：https://www.googleapis.com/auth/script.scriptapp」，编辑器运行 `installTriggers` 弹出「需要授权」；按暂停规则请主人授权，主人 12/1 在 Chrome 里完成授权后继续。`installTriggers` 先删本项目的 onSourceEdit、dailyJob 触发器，再建测试副本的 onEdit 和每天 07:00（Asia/Shanghai）的定时任务；`assertNotProduction_` 拦正式表 | 授权前执行记录：`installTriggers \| 编辑器 \| 失败`、`listTriggers \| 网络应用 \| 失败`<br>授权后 `listTriggers`（安装前）→ `{triggers: [], productionTriggerCount: 0}`<br>`installTriggers` → `removed: 0`，triggers = `{id: 5019054611588186112, handler: onSourceEdit, eventType: ON_EDIT, triggerSource: SPREADSHEETS, sourceId: 1Twq8bEj46pY0LqWy3HmPQ868D1vgE9GoLUFlN8TUlM4}`、`{id: 6299765755621670912, handler: dailyJob, eventType: CLOCK, triggerSource: CLOCK, configuredHour: 7, configuredTimeZone: Asia/Shanghai}`<br>`listTriggers`（安装后）→ 同上两条，`productionTriggerCount: 0`<br>截图 `screenshots/F2-triggers-01.png`（编辑器「触发器」页）：已打开查看，显示 2 个触发器：onSourceEdit「基于电子表格 - 编辑时」，上次运行 2026年11月30日 15:13:44，错误率 0%；dailyJob「基于时间」，还没运行过（第一次在 12/1 中国时间 07:00–08:00 之间）<br>执行记录（「脚本执行」页）：6 次 `onSourceEdit \| 触发器 \| 已完成`，时间 15:06:44、15:07:50、15:08:54、15:10:23、15:11:48、15:13:44（浏览器时区 UTC-5，即中国时间 12/1 04:06–04:13），和 6 次网页编辑一一对应。google_workspace MCP 在验证中途断开，`get_script_activity` 用不了，改读编辑器「脚本执行」页<br>编辑者邮箱（§14）：6 次表格编辑的日志「操作人」都是 `william.he@yamibuy.com`，`e.user` 能拿到。只验证了编辑者是 William 本人（触发器所有者）的情况；其他同域编辑者的邮箱能否拿到，要在 FEAT-004 或 P5 有别人编辑时再看，拿不到会写「(未知)」（R19）<br>诊断截图 `screenshots/F2-sheet-debug-01.png`（已查看：第一次只用 `insertText` 没进入编辑状态，C112 仍为空）、`F2-sheet-debug-02.png`（已查看：G69 第一次改 7.已取消 时页面状态正常，读数延迟，稍后确认已归档） | 通过（dailyJob 定时运行待 12/1 07:00 后在「脚本执行」页确认；非 William 编辑者的邮箱待后续验证） | 002 |

## 测试数据

| 编号 | Project Name | 用途 | FEAT |
|---|---|---|---|
| （FEAT-001 没有新造测试行） | | | |
| 853 | [TEST] 新增区移入测试 | MCP 写在新增区第 106 行（Priority 75），runNumberingNow 编号 853，runSortNow 移入 Developing（现在第 19 行） | 002 |
| 854 | [TEST] Hold-Adhoc | MCP 在 Adhoc 标题下插入一行，浏览器改 9.Hold → 移到 Waiting Pool 第一行（现在第 71 行） | 002 |
| 855 | [TEST] 归档-完成 | Developing 末尾，F 列测试 OP 号 OP-99901（带链接），浏览器改 6.已完成 → Closed OP 第 477 行（透视表 William、Tech、Grand Total 各 +1） | 002 |
| 856 | [TEST] 归档-取消 | Developing 末尾，F 列测试 OP 号 OP-99902（带链接），浏览器改 7.已取消 → Closed OP 第 478 行（不计入透视表） | 002 |
| 857 | [TEST] Hold-Developing | Developing 末尾，浏览器改 9.Hold → Waiting Pool（现在第 72 行） | 002 |
| 858 | [TEST] 已合并不动 | Developing 末尾，浏览器改 8.已合并 → 位置不变（现在第 68 行） | 002 |
| 859 | [TEST] 表格入口编号测试 | 浏览器在新增区第 112 行输入 Project Name → onSourceEdit 自动编号 859（855、856 归档删行后现在第 110 行） | 002 |

说明：D2、D3、P2、P3、P6 的行号是当时的读数。之后为浏览器验证插入了 5 行 `[TEST]` 行，并归档、移动了其中 4 行。FEAT-002 结束时 `debugSnapshot` 返回的结构是：Adhoc 第 2–3 行（0 条需求）；Developing 标题第 4 行，需求第 5–68 行（64 条），357 在第 69 行；Waiting Pool 标题第 70 行，需求第 71–100 行（30 条），393 在第 101 行；新增区标题第 102 行，表头第 103 行，需求第 104–110 行（7 条）。需求共 101 条。计数器：配置页 859、OP List 最大编号 859、Closed OP 最大编号 856。Closed OP 共 477 行数据，最后一行是第 478 行。`duplicateNumbers: {}`。测试 OP 号 OP-99901、OP-99902 是编造的 `[TEST]` 链接，只在测试副本里。
