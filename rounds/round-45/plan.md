# Round 45 计划：需求详情支持修改 Priority

## 背景

需求详情抽屉（`js_dialogs.html`）上半部分只读信息显示 Priority，但「修改」区没有 Priority 输入框，无法在详情里直接调整优先级。

## 目标

1. 在需求详情「修改」区新增 Priority 数值输入框。
2. 保存后写回 OP List 的 `Priority` 列（按表头名定位），写变更日志，并按新 Priority 重新排序。
3. 支持留空表示不设优先级；有值时校验 1–100 的数字（允许小数，与新增表单一致）。
4. 权限（已向主人确认）：
   - 管理员、技术组可改任意未归档需求；
   - 业务角色只能改自己需求（按 Project Owner 匹配）；
   - 已归档需求不可改。

## 改动范围

- `src/ConstantsWrite.js`：新增 `EDIT_PRIORITY` 动作、`WRITE_KIND.PRIORITY`、`WRITABLE_FIELDS.PRIORITY`、`MIN_PRIORITY`；技术组 / 业务动作清单与业务仅本人动作清单加入优先级。
- `src/WriteSupport.js`：优先级归一化、冲突旧值比对、1–100 校验、按数字写单元格、`latestItemFields_` 返回最新优先级；新增表单共用 `MIN_PRIORITY`。
- `src/BoardData.js`：为每个条目计算 `canEditPriority`（未归档 + 角色权限；业务仅自己需求）。
- `src/js_dialogs.html`：修改区新增 Priority 输入行（`type: priority`），字段值映射，输入框 min/max/step。
- `src/js_drawer_save.html`：保存/预览时把 Priority 映射为数值或空；保存后立即刷新只读信息栏的 Priority。
- `src/ConstantsUiWrite.js`：Priority 提示文案、步长；更新业务可改字段提示。
- 文档：本计划、实现记录、测试报告、复盘，设计文档、决策对照表、交接状态。

## 测试计划

1. Node VM 单测：权限（管理员/技术/业务本人/业务他人/只读）、归一化与冲突比对、1–100 与留空校验、写数字单元格、非法值与越权拒绝、前端字段渲染与本地字段映射。
2. 静态检查：源码语法解析、文件行数检查。
3. 测试环境：先备份两张测试表；推送测试项目、创建版本、更新固定测试部署；仅用 `[TEST]` 行验证管理员、技术组、业务本人 / 他人的显示与保存，验证留空、非法值、冲突提示和自动排序；逐张查看截图。
4. 清理并核对 OP List / Closed OP 行数、配置页人员表与备份一致；记录变更日志清理。
5. 提交前检查 diff 与敏感信息；提交 commit（不擅自 push）。

## 数据安全

- 只操作测试项目 + 测试副本 + 测试辅助表格；正式表只读，不写正式环境。
- 不保存或清空例会基线，不触发发邮件，不访问生产地址。
