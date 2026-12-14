# FEAT-004 验收记录：写回、权限、冲突检查、排期明细、新增、管理员按钮

- 作者：William.He（执行：Kiro，workflow wf_6b87dab7b80d874f）
- 时间：2026-12-01 11:40–12:40（中国时间）
- 环境：测试副本 1Twq8bEj46pY0LqWy3HmPQ868D1vgE9GoLUFlN8TUlM4；辅助表格 1j2wSJ-TrIAzYgP4TG2TPue6zvESc2e0wpDuf1yOIPaU；Apps Script 1T__5Fh_…8IWFd_SC。正式表没有读写。
- 备份（第一次写入前）：测试副本 →「[BACKUP P3前 2026-12-01] [TEST] Ops Project List」19c6jSxZ2lxFllsSkNz431BufF1jft7ebrhgB5h9q75Y；辅助表格 →「[BACKUP P3前 2026-12-01] Ops Board 数据（测试）」1vgk8mzWdDqXRNIgNvSYQ78gTJL-h8taTXf_-mIqFDik。
- 部署：「Ops Board 测试」AKfycbxedk4…kuAiKV-A 从版本 6 更新到**版本 7**；/exec?v=7 打开后页头三个管理员按钮都在，console 和 pageerror 为 0。主人原部署「PD 看板 应用」没有动。
- 截图目录：`verification/FEAT-004/`，下面列出的每张都用 read_file 打开看过。
- 配置页 William 的角色（`配置!D2`）测试中改成「技术」「业务」，最后已改回「管理员」。

## 新增和修改的文件（src/ 与项目一致）

| 文件 | 内容 |
|---|---|
| ConstantsWrite.js（新） | 权限动作 ACTIONS、角色矩阵 ROLE_ACTIONS、可写字段白名单、状态选项、输入上限、错误码 CONFLICT / INVALID、提示文字、批注文字 |
| Permissions.js | `canPerform_`、`requireAction_`、`isOwnerOf_`（R8，邮箱 @ 前部分比较）、`canActOnItem_` / `requireActionOnItem_`（业务只能改自己需求的确认截止）；`publicVisitor_` 带 actions |
| WriteSupport.js（新） | 字段白名单、旧值和当前值规范化、Q2 选列 `releaseColumnKey_`、写单元格（日期按表格时区 0 点 + M/d/yyyy，其他设常规格式）、冲突错误、新增行插入位置、新增表单校验 |
| WriteApi.js（新） | `apiUpdateField`、`apiAddItem`、`apiMoveBack`、`apiSortNow`、`apiBatchTerminal`、`apiCheckAction` |
| ScheduleWrite.js（新） | `apiSaveSchedule`、明细版本号（MD5 前 16 位）、整组替换（先追加后删旧行）、同步 OP List 人天 / Tech Owner / 计划开始 + 批注 |
| WebApp.js | `apiSaveBaseline` 改用 `requireAction_(SAVE_BASELINE)`；`toApiError_` 认 WRITE_ERROR_CODES，冲突时带 latest |
| BoardData.js | 条目加 `details`、`detailVersion`、`canEditConfirmDue`；返回 `people`（姓名、全名、角色） |
| ConstantsUi.js / ConstantsUiWrite.js（新） | 前端常量和文字 |
| index.html、css_dialogs.html（新）、js_write.html（新）、js_dialogs.html（新）、js_schedule_edit.html（新）、js_add_form.html（新） | 页头操作按钮、需求详情抽屉、排期明细编辑、新增表单、批量处理预览确认 |
| js_kanban.html | SortableJS 拖卡片改状态，点卡片开抽屉 |
| js_timeline.html、js_timeline_items.html | 按人泳道条块可拖（`itemsAlwaysDraggable` + 吸附到整天），点条块开抽屉 |

## api 清单和错误码

| 接口 | 权限 | 说明 |
|---|---|---|
| `apiGetBoardData(opts)` | 能看就行（R7） | 新增 people、details、detailVersion、canEditConfirmDue |
| `apiUpdateField(编号, 字段, 旧值, 新值, 原因)` | 字段对应的动作；业务的确认截止还要是自己的需求 | 字段：STATUS、CONFIRM_DUE、PLAN_START、ETA（发布日期，Q2 选列）、TECH_OWNER。状态 6/7 立即归档，9 移到 Waiting Pool；写完排一次序 |
| `apiSaveSchedule(编号, 明细行, 版本)` | EDIT_SCHEDULE（技术、管理员） | 版本不一致 → CONFLICT，附 latest.details |
| `apiAddItem(form)` | ADD_ITEM（技术、管理员） | 放入区默认：有数字 Priority → Developing，否则新增区 |
| `apiMoveBack(编号)` | MOVE_BACK（管理员） | 不在 Waiting Pool、或状态还是 9.Hold → INVALID |
| `apiSortNow()`、`apiBatchTerminal(dryRun)`、`apiSaveBaseline()` | 管理员 | 批量只有明确传 false 才执行 |
| `apiCheckAction(action)` | 按动作 | 日历、配置、延期标注写接口在 FEAT-005 才有，先用它验证这三个动作的权限 |

错误码：`FORBIDDEN`（无权限）、`CONFLICT`（此需求已被他人修改，已刷新，附 latest）、`INVALID`（输入不合法、字段不在白名单）、`DUPLICATE_NUMBER`、`NOT_FOUND`、`LOCK_TIMEOUT`、`SHEET_STRUCTURE`、`INTERNAL`。维护函数（ping、debug*、run*）没有经过 runApi_，越权时 google.script.run 走失败回调，信息为「FORBIDDEN: 无权限」。

## 验收标准逐条

### 1. 越权调用全部返回无权限，表格不变 —— 通过
- 角色 = 技术（`配置!D2` 改成「技术」后刷新）：`apiCheckAction` EDIT_CALENDAR / EDIT_CONFIG / EDIT_DELAY、`apiSortNow`、`apiBatchTerminal(false)`、`apiMoveBack('854')`、`apiSaveBaseline` 都返回 `{ok:false, error:{code:"FORBIDDEN", message:"无权限"}}`；`ping`、`runSortNow` 失败回调「Error: FORBIDDEN: 无权限」。
- 角色 = 业务：`apiUpdateField` 改状态、改 ETA，`apiSaveSchedule`，`apiAddItem`，`apiBatchTerminal(true)` 都返回 FORBIDDEN；`debugIdentity` 失败回调「FORBIDDEN: 无权限」。
- 这些调用没有对应的变更日志行（日志第 64–67 行之间只有允许的写入），表格对应格子没变。

### 2. 业务只能改自己需求的确认截止；技术能改状态、日期、负责人、排期明细 —— 通过
- 技术：853 状态 2.待确认 → 3.待开发、计划开始 → 12/8、Tech Owner → Perry 都成功（日志第 64–66 行）；`apiCheckAction('ADD_ITEM')` 通过。排期明细由技术保存的路径和管理员相同（同一个动作 EDIT_SCHEDULE）。
- 业务：860（Project Owner = William）确认截止 12/2 → 12/3 成功（日志第 67 行「业务改自己的」）；861（Project Owner = Claire）返回 FORBIDDEN。界面上 `canEditConfirmDue` 分别是 true / false。

### 3. 冲突提示「此需求已被他人修改，已刷新」，表格里别人写的值保留 —— 通过
- 看板打开 861 详情（有效 ETA 12/9）后，用 MCP 把 `OP List!O19` 写成 12/11/2026；在抽屉里把预计发布改成 12/16 点保存 → 右下角红色提示「此需求已被他人修改，已刷新」，抽屉刷新显示 12/11。**更正（第二轮）**：`F4-conflict-01.png` 拍在刷新中途（抽屉里预计发布仍是 12/16、有加载圈），不能证明刷新结果。第二轮在刷新完成后重拍，见 `round2/R3-conflict.png`（场景改用「确认截止」：MCP 写 `OP List!M16`=12/4，抽屉里改 12/8 保存，提示「此需求已被他人修改，已刷新」，抽屉和后面的卡片都显示 12/4）。
- 读 `OP List!N19:P19`：O19 = 12/11/2026，没有被 12/16 覆盖；日志没有这次写入。
- 另两次 API 冲突：860 旧值带错状态、861 旧值带错状态，都返回 CONFLICT 和 latest。排期明细带错版本号（`wrongversion`）返回 CONFLICT 和 latest.details。

### 4. 改发布日期：N 为空写 N，N 有值写 O、N 不变 —— 通过
- 860 N = 12/18 → 改成 12/23：写进更新发布时间（返回 column「更新发布时间」，日志第 37 行），`OP List!O24` = 12/18/2026 不变，P24 = 12/23/2026。
- 862 N 为空 → 改成 12/19：写进预计发布时间（日志第 63 行「预计发布时间 → 12/19/2026」）。

### 5. [TEST] 多人排期测试 —— 通过
- 860 `[TEST] 多人排期测试` 用看板新增（Priority 70，Developing）；`apiSaveSchedule` 按 §6.2 设三人：Jun 12/1–12/12 10 天、Luke 12/8–12/12 5 天、Nikki 12/8–12/10 3 天。
- 读 `OP List!A24:Q24`：Tech Owner = `Jun/Luke/Nikki`（按天数降序）、计划开始 = 12/1/2026（最早开始）、人天 = 18；K24、L24、N24 三格批注「由看板维护（排期明细）」。
- `排期明细!A1:H4`：3 行，更新人 william.he@yamibuy.com。
- 详情抽屉（`F4-details-01.png`）：三行明细、合计 18 天，Tech Owner 输入框锁定并提示「由排期明细维护」。
- 时间轴拖动：在按人泳道把 Nikki 的段向右拖一周（`F4-drag-01.png` 是拖动中的截图）→ 排期明细第 4 行变成 2026-12-15 ~ 2026-12-17，日志第 48 行「排期明细 … Nikki 2026-12-08~2026-12-10 3天 → Nikki 2026-12-15~2026-12-17 3天」。
- 过程中发现并修复：① vis 默认只能先点选再拖，加 `itemsAlwaysDraggable`；② 隐藏周日周一时 vis 吸附到中午，加 `snap` 吸附整天，并在开始落到周日 / 周一时整段挪到下一个工作日（日志第 44、46 行是修复前两次的试拖，日期偏了 1 天，第 47 行用 API 还原后重拖）。
- 发现并修复：新插入的行继承上一行格式，人天 18 显示成 1/17/1900；`writeCell_` 写非日期值前设常规格式，重新同步后 L24 = 18（日志第 45 行）。861 的人天 2 是修复前写的，仍显示 1/1/1900，这是测试行，留着不动。

### 6. 看板新增和表格新增的双向同步 —— 通过
- 看板新增 861 `[TEST] 看板入口新增`（Priority 77）：返回编号 861 = 计数器 860 + 1；日志第 34–36 行（编号、新增需求「放入 Developing」、Developing 顺序 第 66 位 → 第 15 位）；读 `OP List!A19`：861 在 Priority 80（846）和 75（853）之间，添加日期 12/1/2026（中国时间当天）。表单截图 `F4-add-01.png`（截图用的示例没有提交）。
- 表格新增：Playwright 在测试副本第 113 行输入 Project Name、Project Owner、确认截止 12/10/2026（`F4-sheet-input-01.png`），编辑触发器编号 862（日志第 49–51 行，来源 = 表格）。网页输入时名称被 Sheets 自动补全成「[TEST] 表格入口编号测试」，随后用 MCP 改回「[TEST] 表格入口同步」。看板点刷新后出现在「待排期」，显示原因 rule4（确认截止在周期内）（`F4-sheet-sync-01.png`）。

### 7. 拖进 6.已完成 / 7.已取消 有确认、确认后归档；拖进 9.Hold 移到 Waiting Pool —— 通过
- 状态看板把 863 `[TEST] 拖动归档` 拖进 6.已完成 → 弹出「把这条需求改成「6.已完成」会立即归档到 Closed OP，确认吗？」（`F4-kanban-drag-01.png`）→ 确定 → 提示「已归档到 Closed OP」；`Closed OP!A479` = 863，完成日期 12/1/2026；日志第 58–60 行。
- 把 864 `[TEST] 拖动Hold` 拖进 9.Hold → 提示「已移到 Waiting Pool」；`OP List!A73` 是 864（Waiting Pool 标题下第一行）；日志第 61–62 行。
- 7.已取消 走同一判断（`statusArchives` 认 DONE 和 CANCELLED），本次没有单独拖。

### 8. 批量处理终态、移回 Developing —— 通过
- 管理员点「批量处理终态」先预览，确认框列出 845、848、847、846 归档和 499 移到 Waiting Pool（`F4-admin-batch-01.png`），确定后提示「批量处理完成：归档 4 条，移到 Waiting Pool 1 条，失败 0 条」。
- 读 `Closed OP!A480:A483` = 845、848、847、846，完成日期 12/1/2026，846 的 Comment 原样带过去；`OP List!A69` = 499（Waiting Pool）。日志第 68–77 行。
- 移回：857 状态还是 9.Hold 时返回 INVALID「请先把状态改成其他状态再移回」；860 不在 Waiting Pool 返回 INVALID。857 改成 2.待确认、计划开始 12/15 后移回 → `OP List!A66` = 857，在 Developing 末尾（没有 Priority 的放最后），日志第 78–80 行。
- 手动排序：提示「排序完成：移入 0 条，移动 0 条」，日志第 81 行（Developing 已经是目标顺序）。

### 9. debugIdentity 四个邮箱 —— 通过
- perry.wang@yami.com → Perry Wang / 技术；perry.wang@yamibuy.com → Perry Wang / 技术；perry.wang@gmail.com → 无权限；someone@yamibuy.com → 只读（inConfig false）。对照表写「主人确认 @yami.com 账号可识别」，没有联系 Perry、没有发链接。

### 10. 每个写操作都有变更日志，来源 = 看板 —— 通过
- 变更日志第 31–81 行：看板入口的写入都是「看板」；表格入口新增是「表格」（触发器）。

### 11. 截图逐张查看、静态检查 —— 通过
- 截图（都已打开看过）：F4-details-01、F4-drag-01、F4-add-01、F4-sheet-input-01、F4-sheet-sync-01、F4-kanban-drag-01、F4-conflict-01、F4-role-tech-01、F4-role-biz-01、F4-admin-batch-01。
  - F4-role-tech-01：页头「William He 技术」，只剩「＋ 新增需求」，没有手动排序和批量按钮。
  - F4-role-biz-01：860 抽屉里只有确认截止可保存，其他字段灰色。**更正（第二轮）**：该截图页头被抽屉盖住，看不到角色。页头「业务、没有任何操作按钮、没有铃铛」的证据是 `round2/R3-role-biz-header.png`（页头右侧只有「William He 业务」和刷新；页内读 `hdr-actions` 为空、铃铛隐藏）。
  - 改回管理员后刷新：页头「管理员」，三个按钮恢复。铃铛是 FEAT-005 的内容，本 FEAT 还没有。
- 静态检查：`node --check` 全部 .js 没有 FAIL；.html 的 `<script>` 解析输出 OK；最长文件 Constants.js 558 行（FEAT-004 常量拆到 ConstantsWrite.js），都不超过 800 行。Constants.js、ConstantsWrite.js 拆分时换行变成 CRLF，已用 node 改回 LF，中文无乱码。

## 遗留和需要主人知道的
1. 「编辑」类日志（日志第 49 行）在 A 列编号补上前写入，编号列为空，这是 FEAT-002 已知的顺序问题。
2. 861 人天显示 1/1/1900（修复前的测试数据）。
3. 拖动排期只吸附到日历日，拖到周日、周一时整段顺延到周二；工作日历例外（调休上班）在 FEAT-005 接入后再调整。
4. 测试行：853、857、858、860、861、862（OP List），863（Closed OP），864（Waiting Pool）；以及 845–848 已按验收要求真实归档到 Closed OP，499 已移到 Waiting Pool。
