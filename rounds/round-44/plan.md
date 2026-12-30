# Round 44 计划：看板开机欢迎动画增加管理员全局开关

## 需求

主人提出：「给我添加功能，看板开启时的动画可以有开关 开启 或者 关闭」。经确认采用**管理员全局开关**：由管理员在「设置」里统一开启或关闭，全员打开看板都按这个开关决定是否播放开机欢迎动画。

## 方案

1. 配置页参数块新增参数「开机欢迎动画」，取值「开启」/「关闭」，默认开启；参数缺失、为空或不认识时按开启处理，避免旧环境升级后误关。
2. 新增 `src/UiSettings.js`：
   - `readUiSettings_(params)` 返回 `{ welcomeAnimation: boolean }`；
   - `normalizeUiSettings_` 只接受布尔值；
   - `apiSaveUiSettings` 要求 `ACTIONS.EDIT_CONFIG`，脚本锁下只写有变化的参数（首次保存自动追加参数行），并记变更日志。
3. 设置面板 `src/js_settings.html` 新增「界面」页签，只放「看板开机欢迎动画」下拉（开启 / 关闭），说明「管理员统一开关，全员共用；关闭后新打开的看板不再播放，已打开的页面不受影响」。
4. 快照下发：
   - `SettingsPanel.js` 的 `adminSettingsPayload_` 返回 `ui`，`buildUx3Base_` 返回 `uiDefaults`；
   - `BoardData.js` 的 `buildBoardBase_` 带上 `uiDefaults`（所有人可见，不随 `adminSettings` 被剔除）。
5. 开机欢迎动画 `src/js_mascot_welcome.html` 在 `mascotMaybeWelcome_()` 最开始判断 `mascotWelcomeEnabled_()`：只有 `uiDefaults.welcomeAnimation === false` 才跳过，旧快照没有 `uiDefaults` 时保持开启。
6. 常量与文案放在 `ConstantsUx3.js` / `ConstantsUiUx3.js`，前端通过 `UX.UI_DEFAULTS` / `UX.UI_VALUES` 和 `UXT.UI_*` 使用。

## 验证

- Node VM 单元测试：读取默认值 / 合法值、保存权限与写入、只写变化、非法输入拒绝、欢迎动画 gate（关闭 / 开启 / 旧快照 / 减弱动效）、改动脚本语法。
- 测试环境：先备份测试副本和测试辅助表格，推送测试项目、建 v127、更新固定测试部署 @127；在已登录浏览器的测试部署里打开「设置 → 界面」切换关闭并保存，验证新打开的看板不播放欢迎动画；切回开启后验证欢迎动画恢复；最后清理新增参数行与变更日志并核对主表与备份一致。
- 正式环境本轮不推送，正式表不改动。
