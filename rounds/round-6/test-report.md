# Round 6 测试报告

## 1. 测试环境回归（v46）

- 部署「Ops Board 测试」@46（v44、v45 部署过，v46 仅同步注释），源码与正式项目 v2 一致（77 个文件）。
- 浏览器打开 `/exec?v=45`（与 v46 只差注释）：页面标题「Ops Board（测试）」，标题栏徽章「测试」，时间轴/状态看板正常加载（18 条显示），控制台 0 error。
- 测试环境仍使用测试副本与测试辅助表格；测试期间未对正式表做测试行写入。

## 2. 正式表预检与修正结果

| 项 | 修正前 | 修正后 | 核对 |
|---|---|---|---|
| OP List 表头 | 无 BSA期望/10/13 Exp/计划开始 | I=BSA期望、J=10/13 Exp、N=计划开始，R/S 清空、T 流程说明保留 | 与测试副本格式一致 |
| OP List 编号 | 840 重复（row23/110）、863 重复（row29/32）；待编号 row111–113 | 清空 row110、row29；`runNumberingNow` 分配 870(row29)、871(row110)、872(row111)、873(row112)、874(row113)；计数器 874 | 看板快照 `dataIssues` 无编号重复，编号唯一 |
| Closed OP 表头 | A–M | A–R（新增 完成日期/确认截止时间/计划开始/更新发布时间/10/13 Exp） | 与测试副本一致；透视表位于 T2/W2 |
| Closed OP 编号 | A348=6649、A349=6648 | 649、648；最大编号 848 | Closed OP 读取正常 |
| 正式辅助表格 | 复制自测试辅助表格 | 清空变更日志、干净排期行；配置 25 人、排期 843/801/854 | 权限仅 owner |

## 3. 正式看板验证（正式部署 @2；v1 与 v2 只差注释）

- 正式 URL：`https://script.google.com/macros/s/AKfycby28-7ZYtvmZRjNDSsFHQc4PTVwLBuClhQNZ2UnX7tIOyyy9QU7Ol8QXu4x5oQ34Ueh/exec`。
- 首次打开完成 OAuth 授权后页面正常加载：标题「Ops Board」，测试徽章隐藏（`display:none`），控制台 0 error。
- 数据源确认读的是正式表：801 的 `owner=Ziyi`（测试副本里是 Claire）；`effectiveEta=2026-12-18`，`buffer={start:2026-12-13,end:2026-12-18,workdays:4,lane:jun.qu}`。
- 快照 `counts={displayed:18, requirements:106, closedDisplayed:0}`；`dataIssues` 里没有行编号重复（仅有 OP No. 等业务数据缺失提醒，属于源数据本身）。
- 刷新页面后快照包含新编号 870–874，说明 snapshotTick / 变更标记工作正常。
- 正式项目 5 个触发器列表通过 `google.script.run.listTriggers()` 核对，全部指向正式表或时钟触发器。
- 后续仅补充 `Constants.js` 顶部注释，测试项目补发 v46（@46）、正式项目补发 v2（@2），保持源码一致。

## 4. 权限

- 正式 Apps Script 项目「Ops Board 正式」：仅 William He owner。
- 正式辅助表格「Ops Board 数据（正式）」：仅 William He owner。
- 正式环境邮件白名单：默认只发 william.he@yamibuy.com（`MAIL_WHITELIST` 未配置时默认）；对应 `MAIL_BOARD_URL` 默认取 `ScriptApp.getService().getUrl()`，正式看板 URL 即当前部署地址。
