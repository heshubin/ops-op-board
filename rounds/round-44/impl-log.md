# Round 44 实现记录

## 改动文件

- `src/UiSettings.js`（新增）：读取、校验、保存界面设置；`apiSaveUiSettings` 需 `ACTIONS.EDIT_CONFIG`，用脚本锁，只写有变化或配置页缺失的参数行，写变更日志。
- `src/ConstantsUx3.js`：新增 `UI_PARAMS`、`UI_DEFAULTS`、`UI_VALUES`、`UI_MESSAGES`、`UI_LOG`。
- `src/ConstantsUiUx3.js`：前端常量暴露 `UI_DEFAULTS`、`UI_VALUES`；`TAB_KEYS` 增加 `UI: 'ui'`；新增 `TAB_UI`、`UI_HINT`、`UI_WELCOME_LABEL`、`UI_SAVED`。
- `src/SettingsPanel.js`：`adminSettingsPayload_` 复用一次 `readConfigParams_`，返回 `ui`；`buildUx3Base_` 返回 `uiDefaults`。
- `src/BoardData.js`：`buildBoardBase_` 带上 `uiDefaults`（全员可见）。
- `src/js_settings.html`：`settingsTabs()` 增加「界面」页签和 `renderUiTab`；保存后更新 `OB.data.uiDefaults`、toast、`refreshQuietly(true)`。
- `src/js_mascot_welcome.html`：新增 `mascotWelcomeEnabled_()`，`mascotMaybeWelcome_()` 在 `mascotReduced_()` 之前先检查管理员开关，关闭时直接返回，不安排定时器。

## 行为约定

- 默认开启；参数缺失 / 非法值按默认开启。
- 管理员保存后本页立即更新 `OB.data.uiDefaults`，并触发快照重建；其他新打开页面约 1 分钟后或快照刷新后生效。
- 关闭后仅阻止「新打开页面」的欢迎动画；减弱动效、后台标签、窄屏等原有跳过条件不变。
- 首次保存「开启」也会追加参数行，确保配置页有显式记录；值未变化时不重复写表、不记日志。

## 文件规模

- 新增 `UiSettings.js` 约 80 行；其余文件只做小范围增量修改，均远低于 800 行/函数 120 行约束。
