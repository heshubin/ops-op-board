# Round 43 测试报告

- 日期：2026-12-29
- 环境：测试项目 `1T__...8IWFd_SC` / 测试部署 **@126**；测试副本 `1Twq...` + 测试辅助表格 `1j2w...`；正式环境未动。

## 1. 静态检查

```text
node "C:\Users\Willi\AppData\Local\Temp\check-ops-p1.js"
checked 80 bad 0
index include count: 44
```

## 2. Node VM 单元测试

`node rounds/round-43/scripts/test_auto_number_flow.js`：**ALL PASS**（5 个用例）

- 编辑非名称/状态列（Priority）仍调用补号，且未改 Status 不触发归档/移动、未补新号不扫 Adhoc。
- 补出新编号时触发 Adhoc 扫描。
- 编辑 Status 仍先补号、再调用归档/移动，并触发 Adhoc 扫描。
- `onSourceChange` 只有 `INSERT_ROW`/`SORT` 等结构变更才补号，`FORMAT` 不补。
- 看板 `buildBoardData_`：管理员/技术 `fresh` 刷新调用补号；业务 `fresh` 不调用。

## 3. 测试环境真实写入验证

1. 备份测试两表（备份 ID 见 `impl-log.md`）。
2. 通过 Google Sheets 写入测试副本 `OP List!A112:G112`（A 列留空，Project Name 为 `[TEST] R43 自动编号测试`，状态 `2.待确认`）。Sheets API 写入不触发 `onEdit`，因此这也验证了定时快照重建兜底路径。
3. 13:46:32 定时任务（`snapshotTick`）重建快照前自动补号：
   - `OP List!A112` 从空变为 **6653**（其余列保持原值）。
   - 测试辅助表格配置计数器由 **6652 → 6653**。
   - `变更日志` 新增行（第 447 行）：`2026-12-29 13:46:32 / 定时任务 / 编号 6653 / 旧值空 / 新值 6653 / 原因 自动编号（D21）`。
4. 清理并核对：
   - 清空 `OP List!A112:U112`，读取 `A110:U113` 最后有效行为第 111 行（6652），第 112 行已空。
   - 清空 `变更日志!A447:H447`，读取 `A444:H449` 最后有效行为第 446 行（09:51 定时汇总邮件），无 6653 记录。
   - 配置 `J8` 恢复为 **6652**，`J7:J9` 读数为 `9 / 6652 / 2`，与备份计数一致。
   - `Closed OP` 未写入；透视表与配置页人员表未改动，与备份保持一致。
5. 说明：本机浏览器 Google 登录态失效，未能用 Playwright 在表格 UI 中做一次真实手动编辑来触发 `onEdit`；`handleOpListEdit_` 的改动已由 Node VM 用例覆盖，`assignMissingNumbers_` 的真实 Apps Script 执行路径已由上述定时快照重建验证。后续可在测试/正式表格里手工改一次新需求行确认。

## 4. 未做/待确认

- 正式表 A 列提示/保护未执行（需要先备份并征得主人确认）。
- 正式代码未推送、未发布（仍 @11）。
- 未运行定时每日任务/发邮件/例会基线相关操作；测试未触发任何邮件。
