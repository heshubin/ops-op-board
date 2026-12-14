# Round 2 计划（非阻塞建议收尾）

- 编写时间：2026-12-15
- 编写人：看板开发（Trae），@author William.He
- 依据：`handover/02-当前状态与未完成事项.md` 第 3 节第 8 项（Round 1 累积的非阻塞建议）
- 建议来源：`rounds/round-1/review-v26-backfill.md`（R2-1～R2-7）、`rounds/round-1/test-report.md` 第 5 节（R1-1～R1-4）
- 当前线上：「Ops Board 测试」= Apps Script **v27**（2026-12-15 发布）；「PD 看板 应用」= v1，本轮不动
- 本轮不做：第 6 项（删空项目）、第 7 项（收紧项目权限）只能主人自己操作；第 9 项（P5 接正式表）必须另行批准
- 前置：按项目规则，本 plan 经主人确认后才动代码

---

## 0. 本轮要做的事一览

| 顺序 | 事项 | 来源 | 类型 | 产物 |
|---|---|---|---|---|
| 1 | R2-1 拖动保存后悬浮卡里的有效 ETA 还是旧值 | R2-1 | 代码 | `js_schedule_edit.html`、`css_main.html` |
| 2 | R2-2 / R1-1 信息栏同时手改发布日时，toast 红字用写入前的 ETA | R2-2、R1-1 | 代码 | `ScheduleWrite.js`、`DrawerWrite.js` |
| 3 | R2-3 撤销把 N 清空后，发布日旗标残留到下次后台刷新 | R2-3 | 代码 | `js_schedule_edit.html` |
| 4 | R1-2 拖动吸附回原位时一句提示都没有 | R1-2 | 代码 | `js_schedule_edit.html`、`ConstantsUiWrite.js` |
| 5 | R1-3 只剩一个管理员时，删自己/降级自己提示的是「至少要有一个管理员」 | R1-3 | 代码 | `PeopleAdmin.js` |
| 6 | R2-7 写进变更日志的原因里带内部决策号 | R2-7 | 代码（文案） | `ScheduleEtaSync.js`（范围见 5.4） |
| 7 | R2-6 一次性/调试函数长期留线上 | R2-6 | 文档 | `handover/01-看板功能说明.md` |
| 8 | R2-4 / R1-4 复跑 r2-19（改过显示范围后时间轴空白） | R2-4、R1-4 | 测试 | `rounds/round-2/test-report.md` |
| 9 | R2-5 归档报告里「候选截图对不上」的表述 | R2-5 | 文档（不改归档） | `rounds/round-2/review.md` 记一笔 |
| 10 | 发布 v28 + 记录 | — | — | `impl-log.md`、`test-report.md`、`review.md`、handover/02、decision-traceability、README |

顺序理由：1–6 是一次性代码改动，集中改完只走一次发布流程；7 是文档；8 是发布后走查的一部分；9 只是记一笔。

---

## 1. 代码类

### 1.1 R2-1 拖动保存后悬浮卡的 ETA 不刷新

- 现状：`js_schedule_edit.html:438-461`（`saveScheduleQuiet`）成功后只 `applyReleaseLocally` + `refreshReleaseFlag`（更新旗标和条块），没有重建被拖那一段的悬停内容。vis 的悬停卡内容来自条目的 `title`（`js_timeline_items.html:74-97` `tooltipHtml`，`segmentVisItem` 在 `:111` 把它塞进 `title`）。后台 `refreshQuietly(true)` 要 6–14 s 才换数据，所以截图里 toast 已写「同步为 12/13」、悬浮卡还是 12/12。
- 改法：
  1. 新增 `refreshSegmentTooltip(item, visId)`：从 `TL.itemSet` 取当前条目，用 `tooltipHtml(item, current.seg)` 重算 `title` 再 `TL.itemSet.update({ id, title })`（和 `:426` 更新 className 的写法一致）。
  2. 保存成功（`:448-454`）、失败退回（`revertMove`，`:490-501`）、撤销成功（走同一条 `saveScheduleQuiet`）都调一次。
  3. 已经弹出的悬浮卡不会因数据更新重画，所以新增 `hideStaleTooltip()`：给 `body` 加一个类（新 CSS 规则 `body.tl-tooltip-stale .vis-tooltip { display: none !important; }`，和 `css_main.html:251-252` 里 `body.card-open` 同一手法），并在下一次 `mousemove` 时移除，鼠标再移入就是新内容。
- 验收：拖一条需求让发布日期同步 → toast 与悬浮卡的有效 ETA 一致；鼠标移开再移入仍是新值；撤销后悬浮卡回到拖动前的值。

### 1.2 R2-2 / R1-1 手改发布日时 toast 用旧 ETA

- 现状：`ScheduleWrite.js:142` 在 `writeScheduleLocked_` 里用 `effectiveEta_(record)`（读表时的旧值）算 `warning`；`DrawerWrite.js:77-81` 才把用户手填的发布日期写进去。所以手填值不参与计算。
- 改法：
  1. `ScheduleWrite.js` 新增 `manualReleaseEta_(record, list, values)`：取 `WRITE_KIND.RELEASE` 那条改动的新值；非空直接用它（写 N 还是 O，有效值都是它）；为空时按 `releaseColumnKey_` 的清空规则回退——O 有值则有效值 = N，否则为空串。
  2. `DrawerWrite.js:saveDrawerLocked_` 在 `writeFieldChanges_` 之后、`appendChangeLog_` 之前，`manualRelease` 且 `scheduleResult` 存在时用 `scheduleWarning_(plan.clean, manualReleaseEta_(...))` 覆盖 `scheduleResult.warning`。
  3. 前端 `js_drawer_save.html:182` 本来就是读 `result.schedule.warning`，不改。
- 验收：手填 12/30、明细结束 12/22 → 保存后无红字；手填 12/20、明细结束 12/22 → 红字「明细结束 2026-12-22 晚于有效 ETA 2026-12-20」；清空发布日且明细仍有结束日 → 不报红字（没有有效 ETA）。

### 1.3 R2-3 撤销清空 N 后旗标残留

- 现状：`js_schedule_edit.html:379-385` `refreshReleaseFlag` 只在 `item.effectiveEta` 有值时才 `update`，为空时旧旗标留着。
- 改法：`current` 存在但 `item.effectiveEta` 为空时 `TL.itemSet.remove(TL_ID.FLAG + item.id)`（`js_header_mark.html:364` 已有同样的 remove 用法）。
- 验收：N、O 都空的 [TEST] 需求 → 拖一下（脚本写 N）→ 点「撤销」→ 旗标在 1 s 内消失，不用等后台刷新。

### 1.4 R1-2 拖动吸附回原位时没有提示

- 现状：`js_schedule_edit.html:353-356`，位置没变就 `callback(null)`，界面没有任何反馈，主人分不清「拖动失败」和「位置没变」。
- 改法：该分支前加中性提示 `showToast(WT.DRAG_UNCHANGED)`（`ConstantsUiWrite.js:77` 一带新增文案「位置没有变化」），不进「保存中」、不发请求。
- 验收：拖 1 天再拖回原位 → 一句「位置没有变化」，条块不动、没有网络请求；真实位移仍照旧保存。
- 风险：连续拖动时每次落点没变都会提示一次，属于预期（只在用户真的松手时才出现）。

### 1.5 R1-3 唯一管理员时提示措辞

- 现状：`PeopleAdmin.js:246-265` `validatePeopleInvariants_` 先查「至少一个管理员」（`:247`），再查「不能删除自己 / 不能降级自己」（`:252-263`）。只剩自己时，删自己/降级自己先命中的是前者。
- 改法：把访问者自身的检查移到最前，`NEED_ADMIN` 作为兜底留在后面；前端 `js_people_admin.html:156-195` 的顺序本来就是逐行自查在前、`NEED_ADMIN` 在后，不用动（`removePersonRow` 在 `:141-149` 也先拦自己）。
- 验收：只剩一个管理员时，删自己 →「不能删除自己」；降级自己 →「不能把自己改成非管理员」；有两位管理员时删另一位另一位管理员仍允许；提交一份没有任何管理员的名单 → 仍被「保存后至少要有一个管理员」拦住。

### 1.6 R2-7 变更日志原因里的决策号

代码里会写进变更日志、带决策号的原因不止一处（`ScheduleEtaSync.js:21`、`ConstantsUx3.js:80/87/114`、`ConstantsP4.js:243/178/179`、`Constants.js:339-344` 等）。本轮范围见 5.4：
- 方案 a（建议）：只改 `RELEASE_MAINTENANCE_REASON`，去掉「（D28）」，以后新写法不带决策号；已写进日志的第 146 行保持不动。
- 方案 b：把上面列出的原因文案统一清掉决策号（只影响以后写入的行）。

---

## 2. 文档类

### 2.1 R2-6 一次性/调试函数

- `ScheduleEtaSync.js:153` `maintenanceSyncRelease`（会批量写发布日期）、`:181` `debugReleaseMismatch`（只读）都有 `requireAdmin_`，但线上长期存在。
- 改法：代码保留；在 `handover/01-看板功能说明.md` 第 11 节「改代码时容易踩的坑」加一条：只在上线同步时手动运行，先跑只读的 `debugReleaseMismatch` 看命中清单，再跑 `maintenanceSyncRelease`，运行前先备份。

### 2.2 R2-5 归档报告表述

- `workflow-ux3/test-report.md` 是归档材料，不在本仓库，本轮不修改。在 `rounds/round-2/review.md` 记一条：后续引用以 `rounds/` 下的报告为准，datalist 候选要靠代码依据（`js_dialogs.html:310-323`），截图拍不到未展开的候选。

---

## 3. 测试计划（发布 v28 之后）

### 3.1 数据安全准备

| 步骤 | 做法 |
|---|---|
| 备份 | 测试副本、辅助表格各复制一份，记下新文件 ID |
| 测试数据 | OP List 新建 2 条 `[TEST]` 需求（R2-1/R2-3 用 1 条，R2-2 用 1 条）+ 对应排期明细 |
| 配置改动 | R2-4 需要临时改「默认显示范围」，改前记原值（当前 1/3、例会 2/3），测完改回并核对 |
| 恢复 | 测完删 `[TEST]` 行与明细，核对 OP List 92 行 / 末行 855 / Closed OP 483 / 透视表 441·441 / 配置 25 人 / 排期明细 2 行 |

### 3.2 用例

| 编号 | 项 | 期望 | 数据 |
|---|---|---|---|
| T1 | R2-1 拖动后悬浮卡 | toast 与悬浮卡的有效 ETA 一致；移开再移入仍新值 | [TEST] 1 条 |
| T2 | R2-1 撤销后悬浮卡 | 回到拖动前的 ETA | 同上 |
| T3 | R2-2 手填晚于明细结束 | 无红字，N/O 按手填写入 | [TEST] 1 条 |
| T4 | R2-2 手填早于明细结束 | 红字用**手填**的 ETA | 同上 |
| T5 | R2-3 撤销清空 N | 旗标立即消失 | [TEST] 1 条 |
| T6 | R1-2 吸附回原位 | 提示「位置没有变化」，不发请求 | 同上 |
| T7 | R1-3 提示顺序 | 直接调 `apiSavePeople` 提交「删自己」和「降级自己」的名单，分别返回「不能删除自己」「不能把自己改成非管理员」；请求失败、人员表不变 | 不需要新增数据（失败请求不写） |
| T8 | R2-4 / R1-4 复跑 r2-19 | 改默认显示范围 → 保存 → 新开页面时间轴完整渲染；改回原值 → 再新开一次仍完整 | 配置页 |
| T9 | 回归 | 拖动正常保存、撤销、信息栏保存、状态看板/风险/例会三视图、K1 周日表头点击 | [TEST] 1 条 |
| T10 | 清理与基线核对 | 见 3.1 | — |

截图放 `rounds/round-2/screens/`（已 gitignore），逐张打开看过再写报告。

---

## 4. 发布

1. `clasp push` → `clasp version "v28: Round 2 非阻塞建议"` → `clasp deploy -i AKfycbxedk4Dl0KtwjfggtngjBr1E7lhkPPLC6-cpOYitJoMGZID91yxJtu8vuk_olkuAiKV-A -V <版本号>` → `clasp deployments` 核对。
2. 推送前先 `clasp clone` 到临时目录和本地 `src/` 比对，有差异先问主人。
3. 不动「PD 看板 应用」部署，不新建部署。

## 5. 已确认的决定（2026-12-15 主人答复）

1. **版本号**：本轮发布成 **v28**。
2. **R1-2**：加「位置没有变化」提示（按 1.4 实现）。
3. **R1-3**：服务端把「不能删除自己 / 不能降级自己」的检查提到「至少一个管理员」之前（按 1.5 实现）。
4. **R2-7 范围**：方案 a，只改 `RELEASE_MAINTENANCE_REASON`，其他历史文案与已写入的第 146 行不动。
5. **R2-4 复跑**：允许临时改「默认显示范围」，测完改回原值并核对配置页。

## 6. 收尾

- `rounds/round-2/` 下写 `impl-log.md`、`test-report.md`、`review.md`。
- 更新 `handover/02-当前状态与未完成事项.md`（第 8 项收尾、线上版本改 v28）、`verification/decision-traceability.md`、`handover/README.md`。
- commit（`[OP-41550]...`，中文，一个 commit 一件事，发布 commit 带 v28），提交后先问是否 push。
