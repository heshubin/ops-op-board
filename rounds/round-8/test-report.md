# Round 8 测试报告

- 日期：2026-12-17
- 测试环境：测试副本 `1Twq8bEj46pY0LqWy3HmPQ868D1vgE9GoLUFlN8TUlM4` + 测试辅助表格 `1j2wSJ-TrIAzYgP4TG2TPue6zvESc2e0wpDuf1yOIPaU` + 测试部署 `AKfycbxedk4…` @51
- 正式环境：正式部署 `AKfycby28-7…` @4（只读验证，不写业务数据）
- 测试体系：`handover/05-测试环境测试体系.md`

## 1. 备份（测试前）

| 对象 | 备份文件 | 备份 ID |
|---|---|---|
| 测试副本 | `[TEST-BACKUP-20261217] Ops Project List - Board 测试副本` | `11JSN4TCVGbLRbsPMZwvMf7Beo-JiAUOE6NKb29ej9AU` |
| 测试辅助表格 | `[TEST-BACKUP-20261217] Ops Board 数据（测试）` | `1JhauxcfmzAFpzJ7lgSHlIU_uWfKbv-klIackz6SyZik` |

测试基线：测试副本 OP List 340×29、Closed OP 738×51；看板 `requirements 106 / displayed 18 / closedDisplayed 0`；`pending 14`（3.待开发缺 ETA 11 + 缺排期日期 3）；原始风险合计 19（DEV_OVERDUE 1、NO_ETA 3、MISSING_PLAN 14、OVERLOAD 1）；配置 25 人 + 参数 `编号计数器 6652`；测试辅助表格 7 页签尺寸与备份一致。

## 2. 静态检查（L1）

- Node 编译 `src/` 所有 `.js` 与 `.html` 内 `<script>`：`bad=0`。
- 改动文件行数：均 ≤800 行；新增函数均 ≤120 行（`isPendingItem_`、`normalizeNumberText_`、`loadPartOpNode`、`renderPending` 等）。
- 没有在代码/文档写入密钥、token、密码。

## 3. 测试环境验收（L3/L4）

### 3.1 风险清单（需求 1）

- 打开测试部署 @50（v51 只改抽屉，不影响风险清单），点击「风险清单」：
  - 顶部 `.risk-summary` 显示「无风险项：确认逾期（业务侧） 0 / 没有负责人 0 / 新需求未排优先级 0 / 排期明细超出发布日期 0」四个绿色 pill；
  - 有风险组渲染为卡片：开发逾期（技术侧）1、没有 ETA 3、缺人天或缺计划开始 14、本周负载超过 100% 的人 1、数据问题 27；
  - 卡片宽度 682px（两列网格），数据问题卡整行；表格名称列、说明列不再竖排挤压；
  - 控制台 0 error。
- 截图已逐张打开查看（1440×950 风险清单全页）。
- 结论：**通过**。空组收起为 pill、有风险组正常展示、原风险项数量未变、表格可读性明显改善。

### 3.2 状态看板（需求 2）

- 1440×950：网格列模板 `54px 54px minmax(240px, 1fr) ×4 54px 54px 54px`；实际宽度空列 54px、有卡片列 257px；空列标题「1.需求中 / 2.待确认 / 7.已取消 / 8.已合并 / 9.Hold」竖排显示；每列 `.klist` 存在且 `Sortable.get` 为真（空列仍是拖拽目标）。
- 1024×768：空列 54px、有卡片列 240px，页面 `scrollWidth == clientWidth`（无页面级横向溢出），空列竖排标签正常。
- 截图已打开查看：1440 宽视觉上窄 rail 与宽列对比清晰、卡片间距与 hover 样式正常。
- 结论：**通过**。

### 3.3 时间轴可改人天（需求 3）

- 在测试副本用看板「＋ 新增需求」新建 `[TEST] Round8 人天与待排期验证`（Function Tech、状态 `3.待开发`、Priority 50、Project Owner William、Tech Owner Luke、人天 2），返回编号 6653。
- 点击待排期里的该卡片打开抽屉：
  - 字段列表出现「人天」，`input[type=number] value=2 min=0.1 max=1000 step=0.1`，可编辑，提示「大于 0 的数字，决定负载和默认条块长度」。
- 修改人天为 `3.5` → 点击「保存」：toast「已保存」，本地 `item.manDays` 与输入框都是 `3.5`；读测试副本 OP List 第 49 行（L 列）实际值为 `3.5`。**写入链路通过**。
- 修改人天为 `0` → 点击「保存」：toast 错误「人天必须是大于 0 的数字」，本地 `manDays` 仍为 `3.5`，表格值未变。**校验通过**。
- 后台刷新期间抽屉保持打开（v51 修复后验证 `drawer.hidden=false`）。**待排期抽屉刷新稳定性通过**。
- 权限：管理员 `visitor.actions` 含 `EDIT_MAN_DAYS`；代码中 `EDIT_MAN_DAYS` 加入 `TECH_ACTIONS`，`BIZ_ACTIONS` 不含；有排期明细时字段提示锁定（由 `!item.hasDetails` 控制）。**权限逻辑通过**。
- 结论：**通过**。

### 3.4 负载「本周构成」OP 号与跳转（需求 4）

- 时间轴切「按人」，点击 Perry Wang 12/15 周负载 140% 的格子打开「Perry Wang · 负载明细」：
  - 本周构成显示 `OP-41340 盘点任务支持 Zone 维度筛选及领取 · 4 天`、`OP-41622 APP 升级，如果是强制升级，那么在任何界面，都弹窗提示强制升级 · 2 天`、`OP-41571 Receive - wms app 弹窗提示优化 · 1 天`；
  - 每个 OP 号为 `<a target="_blank" rel="noopener" href="https://openproject.yamibuy.net/projects/tech-team/work_packages/<id>/activity">` 可点击跳转；
  - 没有 OP 号的项回退内部编号（代码分支核对）。
- 截图已打开查看（负载明细弹窗）。
- 结论：**通过**。

### 3.5 时间轴待排期（需求 5）

- 刷新前旧快照无 `pending` 字段：部署 v50 后打开测试部署，`buildBoardData_` 检测到旧快照缺少 `pending` 自动重建，`generatedAt` 更新，`OB.data.pending` 从 0 变为 14。
- 待排期区域：标题「待排期 14 项」，提示文案已更新；分组：
  - 「3.待开发 · 缺 ETA 11 项」：包含 670「冷冻商品常温保质期管理需求」等；
  - 「缺排期日期 3 项」：867 / 866 / 865 等开发中但无排期日期的需求。
- `OB.itemsById` 含 670（共 29 个条目 = items 18 + pending 新增 11），点击 670 卡片可打开抽屉。
- 新建 `[TEST]` 3.待开发无 ETA 行后刷新：`pending` 从 14 变 15，分组变为「3.待开发 · 缺 ETA 12 项」，卡片出现在第一组且可点击打开抽屉（同时验证需求 3）。
- 筛选：`itemPasses` 过滤保留（代码核对 + 页面切换视图正常）。
- 结论：**通过**。

## 4. 回归检查（L5）

| 项目 | 结果 | 说明 |
|---|---|---|
| 控制台 | 0 error（仅 1 条原有 warning） | 测试与正式一致 |
| 旧快照兼容 | 通过 | 缺 `pending` 自动重建；前端另有旧快照兜底 |
| 权限模型 | 未改业务逻辑 | 仅新增 `EDIT_MAN_DAYS`（管理员/技术）；管理员 actions 已核对 |
| 冲突检测 | 逻辑未变 | NUMBER 类型先归一化（四舍五入 1 位小数）再比较；其他类型不变 |
| 快照刷新 | 通过 | 点击刷新后 `generatedAt` 更新、计数恢复 |
| 日期/延期/负载计算 | 未改 | `Load.js` 只增加 `opNumbers/opLinks` 字段；`BoardData.js` 只增加 `pending` |
| 邮件 | 未触发 | 测试期间未运行 `digestTick`/`runDigestNow`；测试辅助表格 `提醒` 无新增 |
| 窄条块外侧标签 | 未改 | 回归 1440 时间轴显示正常 |
| 发布日期同步 / 缓冲期 | 未改 | 未改对应代码，页面正常渲染 801 缓冲期 |

## 5. 清理与基线核对（L6）

测试产生的唯一写入是 `[TEST]` 行 6653（新增后我没有新建其他行）。清理步骤：

1. 删除测试副本 OP List 第 49 行（`deleteDimension` 行索引 48）：行 49 恢复为 689；表格尺寸恢复为 `340×29`（与备份一致）；Closed OP 未变（`738×51`）。
2. 测试辅助表格「配置」`编号计数器` 从 `6653` 还原为 `6652`（与备份一致）。
3. 删除测试辅助表格「变更日志」测试写入的 4 行（编号 6653 的新增/人天字段写入等），日志回到基线行数；「提醒」「排期明细」「工作日历」「延期标注」「例会基线」无新增。
4. 点击测试看板「刷新」重建快照：`requirements 106 / displayed 18 / closedDisplayed 0`，`pending 14`，页面与 `pending` 中无 `[TEST]`，原始风险合计 19（DEV_OVERDUE 1、NO_ETA 3、MISSING_PLAN 14、OVERLOAD 1），与测试前基线一致。

结论：**测试数据已清理，OP List / Closed OP / 配置 / 变更日志与备份基线一致；正式表与正式辅助表格业务数据全程未写入**。

## 6. 正式环境部署与只读验证

- 推前比对：拉取正式项目线上代码与本地 `src/` 逐文件 Hash 对比，只有本轮预期修改的文件不同，无额外/缺失文件。
- 部署：`clasp -P .clasp.prod.json push` → `clasp -P .clasp.prod.json version "v4: …"` → 固定正式部署 `-V 4`；`clasp -P .clasp.prod.json deployments` 确认正式部署指向 @4。
- 只读验证（打开正式部署 `?v=4`，未做任何保存/拖拽/改字段操作）：
  - 标题「Ops Board」，无「测试」徽章；访问者角色 管理员；
  - 旧快照自动重建（`generatedAt 2026-12-17 17:15:14`）；
  - `counts { requirements: 105, displayed: 17, closedDisplayed: 1 }`；
  - `pending 11`，全部为「3.待开发 · 缺 ETA」，含 670「冷冻商品常温保质期管理需求」；
  - 风险：缺人天或缺计划开始 5、本周负载超过 100% 的人 1、数据问题 23；6 个无风险组收为顶部 pill；
  - 控制台 0 error。
- 结论：**正式发布成功，只改代码，未改正式业务数据**。

## 7. 版本记录

- 测试：`v49` → `v50` → `v51`；测试部署 @51。
- 正式：`v4`；正式部署 @4。
- 「PD 看板 应用」部署 @1 未改动。

## 8. 遗留 / 备注

- 第 6 点 UI 升级只出方案 `rounds/round-8/ui-refresh-proposal.md`，未改代码，等主人确认范围后再实施。
- `js_card.html` 待排期卡片上加「缺 ETA」小标签为可选增强，未做，不影响主功能。
- 状态看板在 1024 宽度下 9 列合计宽度略大于视口（与改造前一致，仍可横向滚动），1440 宽度下完整展示。
