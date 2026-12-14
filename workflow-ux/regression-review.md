# 看板体验升级：功能回归审查（第 3 轮，v17）

- 审查者：独立审查（功能回归角度）
- 日期：2026-12-02
- 材料：`src-v14-backup` → `src` 完整 diff（41 个文件）；第 3 轮增量 `src-v16-backup` → `src`（21 个文件，+863 / −121）；设计文档 D1–D23；`workflow/plan.md` 第 1 节；`verification/decision-traceability.md`；`workflow-ux/plan.md`、`decisions.md`（含「第 3 轮前主人的确认」）、`review.md`（R2-1–R2-10）、`impl-log.md` 第 3 轮；`ux-test/ux-retest-report.md`（v17，18:41 写成，晚于源码最后修改时间 15:44）。没有重跑测试，没有改源码。
- 结论：**CHANGES_REQUESTED**，有 1 个阻塞项（B5）。

## 1. 阻塞项

### B5 新增表单加了「进 Developing 必须选 Function」的硬拦截，主人没有要求，也没有同意

- 位置：`src/js_add_form.html` 第 150–156 行 `addFormProblem`，第 170–173 行 `submitAddForm` 用它直接 `return`；文字 `ConstantsUiWrite.js` 第 69 行 `ADD_FUNCTION_NEEDED`。
- 代码：`const toDeveloping = form.zone === WR.ZONE_KEYS.DEVELOPING || (!form.zone && String(form.priority).trim() !== ''); return toDeveloping && !form.func ? WT.ADD_FUNCTION_NEEDED : '';` 返回非空就不提交。
- 依据：主人这轮的原话只是「新增需求功能中，Function 怎么没有下拉数据可以选？」（impl-log 第 3 轮开头）。设计 §8.5、`workflow/plan.md` 第 15 项列出的表单字段里，Function 不是必填，规则是「有 Priority 进 Developing，没有进新增区」。`decisions.md` 和对照表都没有「Function 必填」的记录；impl-log 第 3 轮把它记成实现方自己加的提示。服务端 `normalizeNewItem_` 也不要求 Function，所以这是只在前端多出来的限制。
- 后果：管理员或技术组新增一条有 Priority、但 Function 还没定的需求，v16 能直接加进 Developing；v17 点「添加」会被红字拦住。用户只能随便挑一个 Function（表格里写进错误的数据），或者改放新增区（改变了 D 区自动归位的结果）。这是现有功能的退化，按简报要先问主人。
- 改法：二选一。① 去掉拦截，只保留下拉（`addFormProblem` 只查名称必填）；如果想提醒，可以在 Function 旁放一行不挡提交的说明。② 用 warning 问主人是否要「进 Developing 必须选 Function」，同意后写进 `decisions.md` 再保留。

## 2. 第 3 轮服务端改动的回归复核（review.md 第 5 节第 4 条要求）

| 项 | 代码证据 | 实测证据 | 结论 |
|---|---|---|---|
| 写接口权限（D9、R22） | `apiSaveDrawer`（`DrawerWrite.js` 第 21–37 行）：有明细时 `requireAction_(EDIT_SCHEDULE)`，每个字段 `requireAction_(spec.action)`，锁内 `checkFieldChanges_` 逐个 `requireActionOnItem_`（业务只能改自己需求的确认截止），和 `apiSaveSchedule`、`apiUpdateFields` 的检查一样。`runApi_` 默认用 `resolveVisitor_` 现读配置页，不用快照身份（R25 只管读路径） | 业务、技术角色本轮没有重测；前端 `can()` 和拖动权限代码没改，第 2 轮结论仍适用 | 保持 |
| 锁和快照失效（U2） | 整个保存在一次 `withScriptLock_` 里，`withScriptLock_` 照旧标记快照过时；成功后前端 `refreshQuietly(true)` 现读 | impl-log、走查第 6 节：保存后 6.9 s 起后台 `apiGetBoardData` | 保持 |
| 冲突检测（§11） | 锁内先 `checkFieldChanges_`（旧值对比表格现值），再 `checkScheduleLocked_`（明细版本号），都通过才写，任何一项冲突都什么都不写。前端字段旧值用 `def.value`，明细带 `SE.version`（`js_drawer_save.html` 第 74–86 行），和第 2 轮修好的 B1 一致；冲突后 `DR.rebase` 照旧 | 走查第 6 节：861 计划开始冲突，预览退回、红字提示，表格没被覆盖（截图 17、18、18b）；impl-log：861 确认截止冲突 | 保持 |
| 计划开始、Tech Owner 同步 | 先 `writeScheduleLocked_` → `syncOpListFromSchedule_` 同步人天、Tech Owner、计划开始，并更新 `model.grid.display`，随后写字段时日志的旧值是同步后的值；用户在信息栏改过的字段覆盖同步值，和 v16 先后两次保存的结果相同。归档（6/7）由 `archiveRow_` 重新读表格，拿到的是写完的行 | 走查第 6 节：860 加 Chris Li + 改确认截止，表格 Tech Owner Jun/Luke/Nikki/Chris Li、人天 20、确认截止 12/4；还原后回到 Jun/Luke/Nikki、18 | 保持 |
| 变更日志 | 明细、同步、字段的日志一次 `appendChangeLog_`；归档、移动日志照旧在 `finishFieldChanges_` 里追加 | — | 保持 |
| 排序（D2） | 有字段改动才 `finishFieldChanges_` → `sortDevelopment_`；只改明细时不排序，和原来 `apiSaveSchedule` 一样 | — | 保持 |
| 新增需求服务端校验 | `addItemLocked_` 在发编号前 `requireOptionValues_`：Function、Project Owner、状态必须在 OP List 下拉规则里或为空，不通过不写、不占编号（D21 不受影响） | impl-log：`XYZ` 被拒、表格不变；877 写入 B=ICQA、E=Claire、G=1.需求中，下拉规则保留 | 保持 |

## 3. 保存后的局部更新和服务端是否一致

- `previewItemLocally` 按表单内容重建这一条的段：明细段和默认段的 id（`条目id:来源:序号`）、字段和 `Schedule.js` `makeSegment_`、`defaultShape_` 第一种情况一致；同步值按 `syncOpListFromSchedule_` 同一规则推算。成功后 `applyDrawerResult` 用服务端返回的人天、Tech Owner、计划开始和字段值覆盖本地推算，再由 `refreshQuietly(true)` 换成服务端整份数据。失败时 `restoreItemLocally` 退回，冲突时 callServer 另外现读。
- 本地只是预览，负载、汇总、风险仍按 U6 由后台现读更新，页头显示「正在更新…」，不会在不提示的情况下停在过期数据上。
- 不阻塞的小问题：保存失败（非冲突）时，`localLane` 为还没有泳道的人临时加进 `OB.data.lanes` 的空泳道（`js_local_item.html` 第 194、205 行）要等下一次后台更新才消失。

## 4. 其他判断

- **Closed OP（U1）**：第 3 轮没改 `SheetModel.js`、`Snapshot.js`，仍按 U1 只读有完成日期的一段。走查 MT-01 例会「完成 4」与之前一致。
- **缓存与刷新（U2–U4）**：没改。`fieldOptions` 随快照缓存，表格里改了下拉规则要等快照重建或点「刷新」，impl-log 已列为已知限制，和 D16 的时延口径一致。
- **工作日历、延期顺延、负载、邮件**：第 3 轮没改这些代码；走查 AD-02、AD-03、TL-12 已验证，邮件沿用之前证据。
- **状态看板（R2-10）**：放卡片后 `beginQuietSave`，成功和失败都 `endQuietSave` + `flushPendingData`，失败时 `putBack` 重画；「保存中」标签在卡片去掉 `is-saving` 后由 CSS 隐藏。
- **决策**：除 B5 外，没有发现被打破的 D1–D23、Q1–Q8、R1–R26。信息栏状态下拉改用 G 列规则的值（测试副本 9 个值，和原来的选项相同）。
- **只碰测试副本**：代码里读写目标仍是 `SOURCE_SPREADSHEET_ID`（测试副本），`Constants.js` 本轮没改；「PD 看板 应用」仍是版本 1（impl-log、走查第 0 节）。877 行建在测试副本上，已删除。
  - 需要主人知道的一点：走查报告第 9 节说 18:3x 测试副本 OP List「已经被编排会话导入正式数据」，原因是主人要用正式数据开会。这一步不在本次代码改动里，审查没有找到主人同意的原文，请主人确认。
- **工作区约束**：新文件 `DrawerWrite.js`、`FieldOptions.js`、`js_local_item.html` 都有 `@author William.He` 和函数注释。新增数值都有命名常量（`BAR_ROUNDING_TOLERANCE_PX`、`EDGE_ARROW_PX`、`BAR_MIN_OP_PX`、`BAR_MIN_NAME_PX`、`BAR_ITEM_GAP_PX`、`TOOLTIP_DELAY_MS`）。最长文件 `js_timeline.html` 741 行，新函数都在 40 行以内。没有发现密钥。

## 5. 验证证据是否够

- 静态检查：62 个文件 `node --check` 和 `new Function` 全部通过（impl-log 第 3 轮）。
- 合并保存、本地预览、冲突退回、「● 已改」、拖动回归在 v17 /exec 上实测（走查第 1、5、6 节）；新增表单下拉只在 `/dev`（和 v17 同代码）上实测。
- 业务、技术角色和状态看板本轮没测（时间限制）。对应的前端权限代码没改，服务端新接口复用同一组检查函数，按代码判断不构成缺失的必需验证。
