# Round 10 实现记录

- 日期：2026-12-18
- 作者：William.He
- 改动文件：`ConstantsWrite.js`、`WriteSupport.js`、`BoardData.js`、`ConstantsUiWrite.js`、`ConstantsUx3.js`、`ConstantsUiUx3.js`、`js_dialogs.html`、`js_drawer_save.html`、`js_archived.html`、`ArchivedWrite.js`

## 1. 权限与写入定义

- `ConstantsWrite.js`：
  - `ACTIONS` 增加 `EDIT_NAME: 'EDIT_NAME'`；
  - `TECH_ACTIONS` 加入 `EDIT_NAME`；
  - `BIZ_ACTIONS` 改为 `[EDIT_CONFIRM_DUE, EDIT_NAME]`；
  - `OWN_ONLY_ACTIONS` 改为 `[EDIT_CONFIRM_DUE, EDIT_NAME]`（业务只有自己需求的标题可改）；
  - `WRITE_KIND` 增加 `NAME: 'name'`；
  - `WRITABLE_FIELDS` 增加 `NAME: { field: FIELD.NAME, action: ACTIONS.EDIT_NAME, kind: WRITE_KIND.NAME }`。

## 2. 服务端

- `WriteSupport.js`：
  - `currentFieldValue_` 对 NAME 返回 `plainText_(record.name)`；
  - `parseNewValue_` 对 NAME 使用 `limitedText_(newValue, WRITE_LIMITS.TEXT_LENGTH)`，空串/全空白抛 `WRITE_MESSAGES.NAME_REQUIRED`（「Project Name 必填」）；
  - `latestItemFields_` 增加 `name: record.name`。
- `BoardData.js`：`personalizeBoard_` 对 `items` 与 `pending` 每条计算 `canEditName`：
  - 已归档：`visitor.isAdmin`；
  - 未归档：`canActOnItem_(visitor, ACTIONS.EDIT_NAME, item.owner, lookup)`。

## 3. 未归档抽屉

- `ConstantsUiWrite.js`：新增 `NAME_HINT`（同步更新到 OP List）、`ARCHIVED_NAME_HINT`（同步更新到 Closed OP）。
- `js_dialogs.html`：
  - `drawerFieldValue` 增加 `map[keys.NAME] = item.name`；
  - `drawerFields` 最上方新增 `NAME` 字段定义（label `OB.T.NAME`，type `title`，`allowed: editable && !!item.canEditName`，hint `WT.NAME_HINT`）；
  - `fieldInput` 对 `type: 'title'` 设置 `maxLength = WR.LIMITS.TEXT_LENGTH`，不挂人员下拉。
- `js_drawer_save.html`：
  - `applyFieldToItem` 增加 `map[keys.NAME] = 'name'`；
  - `applyDrawerResult` 保存字段后若包含 `NAME` 调用 `refreshDrawerHead(item)` 立即更新信息栏头部；
  - 新增 `refreshDrawerHead(item)`（替换 `.drawer-head`）。

## 4. 已归档抽屉

- `ConstantsUx3.js`：`ARCHIVED_FIELD_KEYS` 增加 `NAME: 'NAME'`；`ARCHIVED_MESSAGES` 增加 `NAME_REQUIRED: 'Project Name 必填'`，`FIELD_UNKNOWN` 文案加入标题。
- `ConstantsUiUx3.js`：`ARCHIVED_READONLY`、`ARCHIVED_HINT` 文案加入标题。
- `ArchivedWrite.js`：
  - `archivedCurrentValue_` 对 `FIELD.NAME` 返回 `plainText_(record.name)`；
  - `parseArchivedValue_` 对 `FIELD.NAME` 用 `limitedText_` 校验并必填；
  - 注释同步更新。
- `js_archived.html`：
  - 已归档字段区最上方新增标题输入（type `title`，`allowed` 沿用管理员权限，hint `WT.ARCHIVED_NAME_HINT`）；
  - `saveArchivedDrawer` 保存成功后若改了 NAME 调用 `refreshDrawerHead(item)`，再刷新条目和视图。

## 5. 版本

- 测试：`v54`（标题编辑全套）→ `v55`（归档标题提示文案区分 Closed OP）；测试部署 @55。
- 正式：`v6`；正式部署 @6；「PD 看板 应用」@1 未动。
- 语法检查：`checked 70 files, bad=0`。
