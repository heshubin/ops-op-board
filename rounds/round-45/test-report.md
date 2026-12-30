# Round 45 测试报告

## 单元测试与静态检查

执行：`node rounds/round-45/scripts/test_priority_edit.js`

结果：`ALL PASS (6 groups)`，覆盖：

1. 权限矩阵：管理员 / 技术组 / 业务本人可改，业务他人 / 只读拒绝，常量、动作、写法与限制正确。
2. 归一化与校验：`70`、`70.50`、空值、空格、`1`、`100` 通过；`0`、`-1`、`101`、`abc`、`NaN`、`Infinity` 拒绝。
3. 写表：按表头定位列 9，非空写数字，空值清空单元格（`General` 格式）。
4. `checkFieldChanges_`：管理员可写、业务本人可写、业务他人返回 `FORBIDDEN`；旧值冲突返回 `CONFLICT` 且最新值为 `priority=70 / priorityText='70'`；非法值拒绝；清空允许。
5. 前端 `drawerFields` / `fieldInput` / `drawerFieldValue` / `applyFieldToItem`：Priority 行、提示、min/max/step、权限禁用、值映射与清空。
6. 改动文件语法解析通过。

全量源码静态解析 `91` 个文件：本轮修改文件语法全部通过、均 ≤800 行；唯一超 800 行的是既有 `js_timeline.html`（852 行，本轮未改动）。

## 测试环境部署与备份

- 测试项目推送后创建 **v128**，固定测试部署 ID 更新到 **@128**；正式项目仍 **v12 @12**，未推送。
- 测试前备份：
  - 测试副本：`1qVNV5njfZeML_x99nFpEa4DnPiFCv5bosSDs49e-OSk`（`[TEST-BACKUP-20261231] Ops Project List - Board 测试副本 R45`）
  - 测试辅助表格：`1sFhkyZOC1ANOEoXWchysbIXicaVYtfofCy-06oUZOOY`（`[TEST-BACKUP-20261231] Ops Board 数据（测试） R45`）
- 基线：OP List 最后有效行 111（编号 6652）；Closed OP 最后有效行 490；配置页 William 角色 `管理员`、计数器 `6652`、参数「开机欢迎动画=开启」（共 13 行配置表，含 12 个参数）；变更日志基线到 448（447–448 为 2026-12-30 已有的开机欢迎动画日志，保留）。

## 浏览器实测（测试部署 @128）

通过「新增需求」新建两条 `[TEST]` 行（Picking / 3.待开发 / Priority 40）：

- `6653 [TEST] R45 优先级-本人`，Project Owner William
- `6654 [TEST] R45 优先级-他人`，Project Owner Claire

### 管理员

1. 打开 6653 信息栏：只读信息显示 `Priority 40`；「修改」区存在 Priority 行，`type=number`、`value=40`、`min=1`、`max=100`、`step=any`、`disabled=false`；提示为「1–100 的数字，留空表示不设优先级；保存后按 Priority 重新排序」；改动后出现「● 已改」。截图 `C:\Users\Willi\rounds\round-45\r45-admin-detail.png` 已查看。
2. 保存 40→85：本地条目立即变为 `priority=85`，约 11 秒后 toast「已保存」，只读信息刷新为 `Priority 85`；OP List 该行 Priority=85；变更日志新增 `Priority 40→85` 与 `Developing 顺序 第 41 位→第 17 位`；条目移动后抽屉继续跟踪。截图 `C:\Users\Willi\rounds\round-45\r45-admin-saved.png` 已查看。
3. 非法值 `120`：toast「Priority 只能是 1–100 的数字」，本地条目回退 `priority=85`，只读信息仍为 85，未产生越界写表；输入框保留 `120` 供用户修正（保存中状态结束）。
4. 留空保存：toast「已保存」，本地条目 `priority=null / priorityText=''`，只读信息显示 `Priority —`；后续业务保存 66 的变更日志旧值为空，确认表格 Priority 单元格已清空。

### 业务角色

1. 临时把测试辅助表格 `配置!D2` 改为 `业务` 并刷新看板：`visitor.role=业务`，`actions` 包含 `EDIT_PRIORITY`；6653（William 本人）`canEditPriority=true`，6654（Claire）`canEditPriority=false`。
2. 打开 6653：Priority 输入框 `disabled=false`、原值为空；改成 `66` 保存：toast「已保存」，只读信息 `Priority 66`，变更日志 `Priority 空→66`、`Developing 顺序 第 42 位→第 31 位`。截图 `C:\Users\Willi\rounds\round-45\r45-biz-saved.png` 已查看（页头显示「William He 业务」，抽屉内 Priority 66 与已保存状态可见）。
3. 打开 6654：Priority 输入框 `disabled=true`、`value=40`，出现「你对这条需求只有查看权限」。截图 `C:\Users\Willi\rounds\round-45\r45-biz-other.png` 已查看（截图时抽屉层尚未重绘，权限状态以 DOM 断言为准）。
4. 验证后把 `配置!D2` 还原为 `管理员`。

### 技术组角色

1. 临时把 `配置!D2` 改为 `技术` 并刷新看板：`visitor.role=技术`，`actions` 包含 `EDIT_PRIORITY`；6653 / 6654 的 `canEditPriority` 均为 `true`。
2. 打开 6654（刷新后重新打开抽屉以按新角色绘制）：Priority 输入框 `disabled=false`、`value=40`；改成 `55` 保存：toast「已保存」，本地条目 `priority=55`，随后只读信息刷新为 `Priority 55`；OP List 该行 Priority=55；变更日志 `Priority 40→55`、`Developing 顺序 第 42 位→第 37 位`。截图 `C:\Users\Willi\rounds\round-45\r45-tech-saved.png` 已查看（页头「William He 技术」，抽屉 Priority 55 可见；`r45-tech-detail.png` 已查看，截图时抽屉尚未重绘，可编辑状态以 DOM 断言为准）。
3. 验证后把 `配置!D2` 还原为 `管理员`。

### 回归

- 保存后自动排序、变更日志、只读信息刷新、权限禁用/拒绝均正常；浏览器控制台全程 0 error（1 条既有 warning）。
- 未保存或清空例会基线，未触发发邮件。

## 清理与一致性核对

- 删除 OP List 测试行：按清理前实际行号删除 `6653`（行 36）与 `6654`（行 42），删除后 OP List 恢复原行结构。
- 还原配置：`配置!D2=管理员`，`配置!J8=6652`；`开机欢迎动画=开启` 保持不变。
- 清空本轮变更日志行 449–462（共 14 行），保留 447–448 基线；复核日志最后有效行为 448。
- 核对结果：
  - OP List 行 33–44、105–115 与备份逐行一致（行 36 恢复为 682，行 42 恢复为 420），最后有效行 111 为 6652。
  - Closed OP 行 490 为最后有效行，与备份一致（490 行）。
  - 测试副本与测试辅助表格检索 `[TEST]`、`6653`、`6654` 均无结果。
  - 配置页 A1:J13 与基线一致（William 角色 `管理员`、编号计数器 `6652`、12 个参数含「开机欢迎动画=开启」）。
  - 刷新测试看板后角色回到 `管理员`，测试行 6653/6654 不再出现，控制台 0 error。
  - 测试期间未触碰正式表、正式辅助表格与例会基线；正式环境仍 v12 @12。

## 产物与截图

- 截图目录：`C:\Users\Willi\rounds\round-45\`，共 7 张，已逐张用 Read 查看：`r45-admin-detail.png`、`r45-admin-saved.png`、`r45-biz-own.png`、`r45-biz-saved.png`、`r45-biz-other.png`、`r45-tech-detail.png`、`r45-tech-saved.png`。
- 说明：`r45-biz-own.png`、`r45-biz-other.png`、`r45-tech-detail.png` 抓拍时 iframe 的抽屉层尚未重绘，画面中未见抽屉；对应状态以浏览器 DOM 断言结果为准，`r45-admin-detail.png`、`r45-admin-saved.png`、`r45-biz-saved.png`、`r45-tech-saved.png` 可见抽屉内容。
