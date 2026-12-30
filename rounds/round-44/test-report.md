# Round 44 测试报告

## 单元测试与静态检查

执行：`node rounds/round-44/scripts/test_ui_settings.js`

结果：6 项全部通过，覆盖：

1. 参数缺失、空值、非法值默认开启；`开启`/`关闭`、`true`/`false` 正确识别。
2. `apiSaveUiSettings` 经过 `EDIT_CONFIG` 权限校验；首次保存自动追加参数行并写变更日志。
3. 值未变化不写表格、不记日志；`关闭` 改 `开启` 写参数并记录旧值。
4. 非布尔输入被拒绝且不写表格。
5. 开机欢迎动画 gate：管理员关闭不安排定时器；开启正常；旧快照缺 `uiDefaults` 默认开启；`prefers-reduced-motion` 仍跳过。
6. 改动过的服务端 JS 与两个 HTML 内嵌脚本语法解析通过。

## 测试环境部署

- 测试项目推送后创建 **v127**，固定测试部署 ID 更新到 **@127**。
- 测试前备份：
  - 测试副本：`1OZN_NWa1R9ZWkxz2TjjaZJQv9_yQErqodEgA3QbMK_k`（`R44 backup before test - 测试副本`）
  - 测试辅助表格：`1ucUbS5iCbr8yW17jiHfEadU5Rs5FEXRiT-XxbbqybPE`（`R44 backup before test - 测试辅助表格`）

## 浏览器实测（测试部署 @127）

1. 打开设置弹窗，确认页签为：汇总邮件、显示范围、**界面**、人员与权限、数据源。
2. 切换到「界面」：下拉默认「开启」，选项为开启 / 关闭，保存按钮可见；说明文案正常。截图：`C:\Users\Willi\rounds\round-44\r44-ui-tab.png`（已逐张查看）。
3. 选择「关闭」并保存：toast 显示「已保存，新打开的看板按新设置显示」，`OB.data.uiDefaults` 与 `adminSettings.ui` 均为 `{ welcomeAnimation: false }`；辅助表配置页新增第 13 行 `开机欢迎动画 | 关闭`，变更日志新增 1 条 `界面设置：开机欢迎动画 / 空 → 关闭`。
4. 重新打开测试部署（轮询 100ms，共约 7.9 秒）：`uiDefaults.welcomeAnimation = false`，全程未出现 `.top-welcome` 或 `body.is-welcome`，欢迎动画未播放。
5. 切回「开启」并保存：toast 正常，`uiDefaults.welcomeAnimation = true`；辅助表参数行更新为 `开机欢迎动画 | 开启`，变更日志新增 1 条 `关闭 → 开启`。
6. 重新打开测试部署（轮询 30ms）：`uiDefaults.welcomeAnimation = true`，约 916ms 时出现 `.top-welcome` 与 `body.is-welcome`，欢迎动画正常播放；截图：`C:\Users\Willi\rounds\round-44\r44-welcome-on.png`（已查看，顶部欢迎动效出现）。
7. 浏览器控制台无错误。

## 清理与一致性核对

- 清理测试辅助表格新增参数行：清空 `配置!I13:J13`。
- 清理本轮变更日志：清空 `变更日志!A447:H448`；复核最大有效行回到第 446 行（2026-12-29 汇总邮件记录）。
- 核对：
  - 配置页人员表 A1:H 未改动；参数行回到原有 11 个参数。
  - OP List：测试副本与备份 A 列 111 行完全一致。
  - Closed OP：测试副本与备份 A 列（A1:A200 与 A201:A500 两段）完全一致，均为 490 行。
- 测试期间未保存或清空例会基线，未触发发邮件。
- 正式环境发布前未做任何改动；随后主人确认「push 并发布」，正式项目发布 v12（@12），仅做只读冒烟：页面标题 `Ops Board`、约 1.56 秒出现开机欢迎动画（正式旧快照缺 `uiDefaults` 默认开启），设置 → 界面可见「开启 / 关闭」且当前为开启，未点击保存、未写正式表。截图 `C:\Users\Willi\rounds\round-44\r44-prod-welcome.png` 已查看。
