# Round 2 审查与收尾

- 时间：2026-12-15
- 审查人：看板开发（Trae），@author William.He
- 审查范围：`rounds/round-2/` 的代码改动（7 个文件）、发布记录、走查结果
- 结论：**通过**（没有阻塞项；两条观察留作后续）

## 1. 逐项结论

| 项 | 改法是否与 plan 一致 | 是否实测 | 结论 |
|---|---|---|---|
| R2-1 悬浮卡刷新 | 一致；v28 的「先隐藏」实测发现在鼠标不动时会重现旧内容，改为 v29「就地换 innerHTML」，功能不变 | T1（v29）、T2（v28） | 通过 |
| R2-2 / R1-1 手改发布日提示 | 一致；`manualReleaseEta_` 在写完字段后重算 | T3、T4 | 通过 |
| R2-3 撤销后旗标残留 | 一致；`refreshReleaseFlag` 空值分支移除 `mk:f:<id>` | T5 | 通过 |
| R1-2 吸附回原位提示 | 一致；位置没变时 `showToast(WT.DRAG_UNCHANGED)`，不发请求 | T6 | 通过 |
| R1-3 管理员提示顺序 | 一致；服务端自身检查提前，`NEED_ADMIN` 留兜底；前端本已如此 | T7 | 通过 |
| R2-6 一次性/调试函数 | 一致；`handover/01` 第 11 节新增第 9 条 | 文档核对 | 通过 |
| R2-7 日志原因去决策号 | 按方案的 a：只改 `RELEASE_MAINTENANCE_REASON`；变更日志第 146 行未动 | 代码核对 | 通过 |
| R2-4 / R1-4 时间轴空白 | 两次改设置后重开页面都没复现 | T8 | 通过（按「未复现」记录） |

## 2. 编码约束自查

| 约束 | 结果 |
|---|---|
| 函数 ≤ 120 行 | `refreshSegmentTooltip` 14 行、`manualReleaseEta_` 11 行；`saveDrawerLocked_`、`saveScheduleQuiet` 增加不超过 5 行 |
| 文件 ≤ 800 行 | `js_schedule_edit.html` 557、`ScheduleWrite.js` 292、`DrawerWrite.js` 91、`PeopleAdmin.js` 425 |
| 不写魔法数字 | 新增只有文案常量与函数，没有阈值 |
| 中文注释、`@author` | 新函数都有中文注释；文件头未改 |
| 读写按表头名 | 未新增按列号的读写 |
| 含中文文件只用编辑器工具改 | 本轮全部用 Read/Edit/Write，没有用 PowerShell 改源码 |

## 3. 数据安全自查

- 只碰测试副本与辅助表格；正式表 `1HrfnB-…` 全程没有读写，也没有加触发器。
- 新建的两条需求都带 `[TEST]`，没有修改任何真实需求行。
- 动过配置页的两处（默认显示范围）测完已改回并读回确认；人员表只用「注定失败的提交」验证提示，没有落库。
- 没有触发发邮件，没有保存/清空例会基线。
- 备份：`1xXyEUXpvUutkkWUi8cyMDuUatjD0Lsl70HxOAag9nCs`（测试副本）、`1DoEVHfYa6YgA-9tqYjq7UUlpdOOzgNOLEFMdGUkdP2M`（辅助表格）。
- 清理后基线与开工前一致（见 `test-report.md` 第 4 节）。

## 4. 版本与发布

- v28：6 项代码改动 + 1 处文案（`RELEASE_MAINTENANCE_REASON`）一起发布。
- v29：只改 R2-1 的显示方式（隐藏 → 就地换内容），其余不变。
- `clasp deployments` 核对：「Ops Board 测试」= 29；「PD 看板 应用」仍为 1，未动；`@HEAD` 未动。
- 推送前 `clasp clone` 比对：本地 76 个文件与线上逐字一致（除本轮 7 个改动文件）。

## 5. 观察（不阻塞，留待以后）

| 项 | 说明 | 建议 |
|---|---|---|
| 设置改完第一次重开页面仍是上次范围 | `VS.window` 存在 localStorage，页面按用户上次范围打开；点「今天」或再开一次才回设置值。这是既有行为，不是本轮引入 | 若主人希望「新开页面严格按设置」，另开一轮改 `js_state.html` 的恢复逻辑，本轮不动 |
| R2-5 归档报告的表述 | `workflow-ux3/test-report.md` 是归档材料，不在本仓库，本轮不改。后续引用以 `rounds/` 下的报告为准；「Tech Owner 候选」这类要看代码依据（`js_dialogs.html:310-323`），截图拍不到未展开的 datalist | 已记录，不改归档 |
| 共用浏览器干扰 | 走查期间这台 CDP Chrome 被另一个会话切换过页面，出现过一次 `frame undefined`，重试后正常；拖动过程中的偶发「未生效」与 Round 1 的结论一致（吸附，不是保存失败） | 下次单人使用浏览器时真人快速连拖确认手感 |
