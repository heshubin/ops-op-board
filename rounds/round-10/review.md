# Round 10 自审记录

- 日期：2026-12-18
- 作者：William.He

## 结论

需求标题（Project Name）已支持在信息栏修改：
- 未归档：管理员、技术组、业务（仅 Project Owner 是自己的需求）可改；
- 已归档：仅管理员可改；
- 空标题被服务端拦截「Project Name 必填」；保存后 OP List / Closed OP 对应单元格、本地卡片、信息栏头部和时间轴同步更新。

## 检查项

- 权限：客户端 `canEditName` 由服务端按访问者计算；服务端 `apiSaveDrawer` / `apiSaveArchived` 继续用 `requireActionOnItem_` / 管理员校验，前端控制不可绕过。
- 字段定义：`WRITABLE_FIELDS.NAME` → `FIELD.NAME`（Project Name 列），`WRITE_KIND.NAME` 独立于人员 TEXT 类型，不受 Tech Owner 的人员归一化影响。
- 归档路径：`ARCHIVED_FIELD_KEYS.NAME`、`archivedCurrentValue_`、`parseArchivedValue_`、归档字段区与保存后刷新均已接入；提示文案区分 OP List / Closed OP。
- 一致性：保存成功后本地 `item.name`、抽屉头、卡片、时间轴立即更新；后台刷新时 `patchDrawer` 使用 `drawerFieldValue` 新映射可同步标题；保存失败沿用 `restoreItemLocally` 回退。
- 数据安全：测试仅用 `[TEST]` 行与 Closed OP 空白行，测后删除/清空、还原编号计数器与变更日志、重建测试快照；正式只推代码。

## 非阻塞观察

- 业务/技术角色的界面表现未切换到对应 Google 账号实测，逻辑通过代码路径核对；如需可在正式环境用对应账号打开自己/别人需求各确认一次。
- 标题最大长度沿用 `WRITE_LIMITS.TEXT_LENGTH`（500）；如需更短可在常量中统一调整。
