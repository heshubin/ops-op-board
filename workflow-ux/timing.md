# 看板体验升级：计时记录

测于 2026-12-02（中国时间），主人的 Chrome（Playwright 连接），窗口 1536×825。服务端计时用 `debugBoardTiming()`，前端计时在看板 frame 里用 `google.script.run` 和页面轮询。

## 1. 改前基线（v14，/exec）

- `apiGetBoardData`：7905 ms，返回 70166 字符。
- `debugBoardSummary().closedDisplayed`：855、856、863、845、848、847、846；显示 29 条，共 36 条。
- `meeting.completed`：845、848、847、846。

## 2. computeBoard_ 各段耗时（HEAD，/dev，连跑 3 次，毫秒）

| 段 | 第 1 次 | 第 2 次 | 第 3 次 |
|---|---|---|---|
| totalMs | 8202 | 10559 | 6703 |
| readClosedOp_（整页，改前的读法） | 1790 | 2394 | 1239 |
| readClosedArchived_（只读有完成日期的行，改后） | 378 | 542 | 359 |
| computeLoad_ | 1322 | 1557 | 503 |
| readOpList_ | 617 | 801 | 501 |
| readScheduleDetails_ | 300 | 518 | 584 |
| readLatestBaseline_ | 493 | 561 | 599 |
| readDelayNotes_ | 243 | 524 | 510 |
| readReminders_ | 575 | 390 | 313 |
| loadCalendar_ | 285 | 387 | 293 |
| openSource_ | 281 | 688 | 314 |
| readOpLinks_（OP List） | 327 | 341 | 142 |
| readOpLinks_（Closed，只读归档段） | 25 | 16 | 21 |
| buildBoardBase_ | 367 | 411 | 266 |
| 前端往返（callMs） | 10341 | 13321 | 8880 |

- Closed OP 共 483 行，有完成日期的 7 行。整页 getValues 235–329 ms、getDisplayValues 275–328 ms；OP List 每次约 3 ms。
- 改后 `debugLoad` 输出和 v14 完全相同；`closedDisplayed` 和显示的条目集合也相同。JSON 长度 73510。

## 3. 读数据

| 项目 | 结果 |
|---|---|
| `apiGetBoardData({})`（读快照） | 1199 / 1275 / 1179 ms |
| `apiGetBoardData({fresh: true})`（现读表格） | 5578 / 10278 ms |
| `apiBoardVersion()` | 1195–1402 ms |
| `ping`（空调用，Apps Script 固定开销） | 2701 / 2344 ms |

两种读法返回的条目集合相同；返回里没有 `peopleFull`；管理员有提醒数据。

## 4. 前端

| 项目 | 结果 |
|---|---|
| 打开 /dev（有快照） | frame 出现 3304 ms，第一个条块 3324 ms；启动数据随页面下发，加载遮罩没有出现 |
| 打开 /exec v15（有快照） | frame 出现 3716 ms，第一个条块 3736 ms；遮罩没有出现；console 无错误 |
| 冷启动（先 `debugSnapshotState(true)` 清快照） | 骨架 365 ms 出现，第一个条块 6345 ms；遮罩没有出现 |
| 时间轴高度（1536×825） | `vis-center` 475 px，时间轴底边 812.6 px（离窗口底 12 px） |
| 时间轴高度（1280×720） | `vis-center` 328 px（时间轴最小高度 420 生效）；筛选条和工具栏 19 个标签没有被截断 |
| 8 周 / 季度 / 4 周缩放 | 窗口 54 / 89 / 26 天，条块 17 / 17 / 12 个 |
| 最大化（1536×825） | Apps Script 的 iframe 不允许原生全屏，走页面内最大化：`vis-center` 606 px，页头和标签页隐藏，Esc 退出后回到 461 px |
| 条块文字 | 17 个条块没有文字超出；右边缘标记 10 个，互不重叠；条块里没有 `.pill.late` |

## 5. 拖动和保存（/dev，[TEST] 数据）

| 项目 | 结果 |
|---|---|
| 松手后条块停在新位置 | 11–60 ms，带「保存中」 |
| 拖动保存成功（`is-saving` 消失、带「撤销」的提示） | 860：7229 ms；874：5588 ms、4224 ms；865 换泳道：约 5 s |
| 后台更新负载和汇总 | 约 16 s 后静默换上 |
| 撤销 | 点「撤销」后 40–50 ms 回到原位并标「保存中」，6617 ms 提示「已撤销」 |
| 冲突（本地版本号改旧后拖动） | 2727 ms 退回原位，提示「此需求已被他人修改，已刷新」 |
| 信息栏一次保存两个字段 | 一次 `apiUpdateFields`（2 个改动），8288 ms 提示「已保存」；两行各闪一次「已保存」；信息栏没有重画 |
| 信息栏冲突 | 3245 ms 提示冲突；后台更新后「原值」换成表格里的值，用户输入保留 |
| 信息栏第二次保存 | 5832 ms |

## 6. 部署

- 版本 15（2026-12-02 03:58 UTC，说明「UX 升级：快照、乐观拖动、小卡片、窄信息栏、最大化」）。
- 「Ops Board 测试」指向版本 15；「PD 看板 应用」仍是版本 1。
- /exec 上 `installTriggers()`：删除 5 个、新建 5 个（onSourceChange、onSourceEdit、snapshotTick 每分钟、digestTick 每小时、dailyJob 7 点）；`listTriggers()` 5 个，`productionTriggerCount` 0。
