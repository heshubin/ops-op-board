# Round 10 测试报告

- 日期：2026-12-18
- 测试环境：测试副本 `1Twq8bEj…` + 测试辅助表格 `1j2wSJ…` + 测试部署 @55
- 正式环境：正式部署 @6（只推代码，正式表 / 正式辅助表格业务数据未写入）
- 测前备份：测试副本 `1hlvYYWB2zp-ndALalkvf_IciaT0C6t-t8B9_obXEXmQ`；测试辅助表格 `1Z1v5tQZTruriFEVJpyCDPRLf0ImUSn2E7H-Za9xxV4s`

## 1. 静态检查

- Node 编译 `src/` 全部脚本：`checked 70 files, bad=0`。

## 2. 未归档需求标题修改（管理员）

1. 测试副本用「＋ 新增需求」新建 `[TEST] Round10 标题修改验证`（编号 6653，状态 3.待开发，计划开始 12/18、ETA 12/25，Tech Owner Luke、Project Owner William、Priority 50），刷新后出现在状态看板 3.待开发。
2. 点击卡片打开信息栏：字段顺序最上方出现 `Project Name` 输入框，值为原标题，未禁用，提示「保存后会同步更新到 OP List 的 Project Name」；`OB.data.items` 中该条 `canEditName: true`。
3. 把标题改为 `[TEST] Round10 标题已修改` 点保存：
   - toast「已保存」；
   - 信息栏头部、输入框、卡片标题立即更新为 `[TEST] Round10 标题已修改`；
   - 读测试副本 OP List 第 49 行 C 列（Project Name）实际值为 `[TEST] Round10 标题已修改`；
   - 控制台无 JS 异常。
4. 把标题改为全空格后保存：toast「Project Name 必填」，本地条目名和表格值保持 `[TEST] Round10 标题已修改` 未变。**必填校验通过**。

## 3. 已归档需求标题修改（管理员）

1. 在测试副本 Closed OP 第 738 行（原本空白行）写入 `[TEST] Round10 归档标题验证`：编号 99001、Tech、6.已完成、完成日期 12/18/2026、Owner William、Tech Owner Luke、人天 2。
2. 刷新后 `counts.closedDisplayed` 从 0 变 1，`OB.data.items` 中出现 `closed: true`、`doneDate: 2026-12-18`、`canEditName: true` 的归档条目。
3. 点击归档卡片打开信息栏：字段为标题、完成日期、Tech Owner、Comment，均可编辑；标题提示为「保存后会同步更新到 Closed OP 的 Project Name」；已归档提示文案包含「标题」。
4. 标题改为 `[TEST] Round10 归档标题已改` 点保存：toast「已保存到 Closed OP」，信息栏/卡片标题更新；读 Closed OP 第 738 行 C 列实际值为 `[TEST] Round10 归档标题已改`。

## 4. 权限核对

- 管理员：`OB.data.visitor.actions` 含 `EDIT_NAME`；未归档 `canEditName: true`；已归档 `canEditName: true`（`visitor.isAdmin`）。
- 技术组：`TECH_ACTIONS` 含 `EDIT_NAME`，`canActOnItem_` 对非 own-only 动作返回角色允许即可，可改所有未归档需求标题。
- 业务：`BIZ_ACTIONS` 含 `EDIT_NAME`，同时加入 `OWN_ONLY_ACTIONS`；`canActOnItem_` 对业务走 `isOwnerOf_(visitor, ownerText, lookup)`，即只能改自己（Project Owner）的需求标题；服务端 `apiSaveDrawer` 同样用 `requireActionOnItem_` 校验，不能绕过前端直接写别人需求。
- 已归档：`personalizeItem` 仅在 `item.closed` 时给 `visitor.isAdmin` 为 true，非管理员不可改；归档保存接口 `apiSaveArchived` 本身也只有管理员能调用。
- 说明：本次未切换业务/技术账号在浏览器中实测，权限矩阵通过代码路径核对（`Permissions.js`、`BoardData.js`、`WriteApi.js`、`ArchivedWrite.js`）。

## 5. 清理与基线核对

1. 删除测试副本 OP List 第 49 行（`[TEST]` 6653）；第 49 行恢复为 689。
2. 清空 Closed OP 第 738 行 A738:S738（恢复原空白行，表格尺寸保持 738×51）；搜索 `Round10` 无结果。
3. 测试辅助表格「配置」编号计数器 `6653` → `6652`。
4. 删除「变更日志」5 行测试记录（编号分配、新增需求、排序、标题修改、归档标题修改）；搜索 `6653` / `99001` 均为 0 条。
5. 点击测试看板「刷新」重建快照：`displayed 18 / requirements 106 / closedDisplayed 0 / pending 14`，`hasTest: false`，`generatedAt` 更新为当前时间。

结论：**测试数据清理干净，测试两张表恢复基线；正式表业务数据未写入。**

## 6. 正式发布

- `clasp -P .clasp.prod.json push`（77 个文件）→ `version "v6: 需求标题可编辑（管理员/技术/业务自己的需求，归档仅管理员）"` → 固定正式部署 `-V 6`；`deployments` 确认正式部署 @6。
- 正式环境只推代码，发布后由主人刷新页面使用。

## 7. 备注

- 前端展示：未归档与已归档抽屉的标题字段都立即更新信息栏头部、卡片与时间轴；保存失败照常回退。
- 冲突检测：标题用 `plainText_` 归一化旧值/当前值比较，保存时把打开信息栏时的原值作为 oldValue 交给服务端；若期间别人改了标题，会按现有冲突机制提示并展示最新值，再次保存为知情覆盖。
