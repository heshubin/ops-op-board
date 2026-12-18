# Round 10：需求标题（Project Name）可修改

- 日期：2026-12-18
- 作者：William.He
- 需求：同事反馈需求创建后标题不能修改，需要在看板里可以改标题。
- 权限确认（已问主人）：
  - 未归档需求：管理员 + 技术组 + 业务（业务仅自己的需求，按 Project Owner 匹配）；
  - 已归档（Closed OP）需求：仅管理员可改。
- 测试前备份（2026-12-18）：
  - 测试副本 `1hlvYYWB2zp-ndALalkvf_IciaT0C6t-t8B9_obXEXmQ`（`[TEST-BACKUP-20261218] Ops Project List - Board 测试副本`）
  - 测试辅助表格 `1Z1v5tQZTruriFEVJpyCDPRLf0ImUSn2E7H-Za9xxV4s`（`[TEST-BACKUP-20261218] Ops Board 数据（测试）`）

## 方案

1. 权限与写入定义（`ConstantsWrite.js`）：
   - 新增 `ACTIONS.EDIT_NAME`；
   - 加入 `TECH_ACTIONS`（技术）、`BIZ_ACTIONS`（业务）和 `OWN_ONLY_ACTIONS`（业务只能对自己的需求做）；
   - `WRITE_KIND.NAME` 与 `WRITABLE_FIELDS.NAME`（字段 `FIELD.NAME`，动作 `EDIT_NAME`）。
2. 服务端（`WriteSupport.js`、`BoardData.js`）：
   - `parseNewValue_` 的 NAME 类型：`limitedText_` 去空白并限制 500 字，空标题抛「Project Name 必填」；
   - `currentFieldValue_` / `latestItemFields_` 带 `record.name`，冲突检测用规范化文本；
   - `personalizeBoard_` 计算每条的 `canEditName`：已归档 `visitor.isAdmin`，未归档 `canActOnItem_(visitor, EDIT_NAME, item.owner, lookup)`（业务非本人为 false）。
3. 未归档抽屉（`js_dialogs.html`、`js_drawer_save.html`、`ConstantsUiWrite.js`）：
   - 字段区最上方新增「Project Name」单行输入（类型 `title`，带 500 字上限和提示「保存后会同步更新到 OP List 的 Project Name」），`allowed: editable && item.canEditName`；
   - 保存后 `applyFieldToItem` 写回 `item.name`，立即刷新信息栏头部、卡片与时间轴；失败回退沿用原有机制。
4. 已归档抽屉（`ConstantsUx3.js`、`ConstantsUiUx3.js`、`js_archived.html`、`ArchivedWrite.js`）：
   - `ARCHIVED_FIELD_KEYS` 增加 `NAME`；`archivedCurrentValue_` / `parseArchivedValue_` 支持 NAME（必填、500 字）；
   - 已归档字段区增加标题输入（管理员可改，提示「保存后会同步更新到 Closed OP 的 Project Name」）；
   - 归档保存成功后同样刷新信息栏头部、卡片和时间轴。

## 测试

- 测试环境新建 `[TEST]` 行（有日期，显示在状态看板），管理员在抽屉改标题 → 本地卡片/抽屉头/OP List C 列同步；空标题被拦截。
- 测试环境在 Closed OP 空白行造 `[TEST]` 归档行（完成日期当天），管理员在抽屉改标题 → Closed OP C 列同步；测后清空该行。
- 权限矩阵：管理员 `visitor.actions` 含 `EDIT_NAME`；代码核对技术/业务（自身需求）可改、业务非自身不可改、已归档仅管理员。
- 清理 `[TEST]` 行与归档测试行、还原编号计数器 6652、删测试日志、刷新测试快照，核对基线。
- 通过后推正式 v6，只推代码不动正式数据。
