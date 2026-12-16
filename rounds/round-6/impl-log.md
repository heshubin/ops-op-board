# Round 6 实现记录

## 代码改造（测试 v44–v46，正式 v1–v2 同一份代码）

- `src/Constants.js`：新增 `ENV_NAMES`、`ENV_PROP_KEYS`、`PRODUCTION_SCRIPT_ID`、`PRODUCTION_AUX_SPREADSHEET_ID`；`resolveEnvConfig_()` 按 `ScriptApp.getScriptId()` 自动识别环境（仅正式项目 ID 进 prod；其它一律 test 并硬拦截正式表）；支持脚本属性覆盖数据源/辅助表/邮件白名单；新增 `isProdEnv_()`、`envProperty_()`、`resolveMailWhitelist_()`；正式标题「Ops Board」、测试标题「Ops Board（测试）」；新增 `ERROR_CODES.ENV_MISMATCH`。
- `src/Guard.js`：`assertNotProduction_` 改为 `assertEnvSheetAllowed_`（测试环境禁访问正式表；正式环境禁访问测试表格）。
- `src/SheetModel.js`：`getSourceSheet_` 改用 `assertEnvSheetAllowed_`。
- `src/Maintenance.js`：`installTriggers()` 按当前环境 `SOURCE_SPREADSHEET_ID` 安装并改用环境守卫；`listTriggers()` 返回 `env`。
- `src/Mail.js`：主题前缀按环境（正式 `[Ops Board] 汇总 `）；看板链接优先脚本属性 `MAIL_BOARD_URL`，正式环境默认 `ScriptApp.getService().getUrl()`。
- `src/ConstantsP4.js`：新增 `MAIL_TEXT.PROD_SUBJECT_PREFIX`。
- `src/ConstantsUi.js`：正式环境 `ENV_BADGE` 为空。
- `src/ConstantsUiAdmin.js`：邮件白名单说明动态取 `MAIL_WHITELIST`。
- `src/SettingsPanel.js` + `src/ConstantsUx3.js`：数据源页说明按环境显示，移除旧 `SOURCE_SWITCH_NOTE`。
- `src/css_main.html`：`.env-badge:empty { display: none; }`。
- 新增 `.clasp.prod.json`（指向正式项目 `1KGq...`，rootDir `src`）；`.clasp.json` 仍指向测试项目。

## 备份与正式辅助表

- 正式表备份：`1g-FSsftxl37NMkQf2DKfYHKryGKKFhNGv1kNgiyVjuc`（BACKUP Ops Project List 2026-12-17 pre-P5）。
- 测试辅助表备份：`1wugYSF8AV3YtbMQ5uKDp8HYijLBJ9CDcSeGWSfQQbzU`。
- 正式辅助表「Ops Board 数据（正式）」：`16L6YgW_3q_b0pBrjqwJub2Rk5Yd_-S1sodRja49PMMU`，从测试辅助表复制；清空 `变更日志` 数据行和 `排期明细` 两行空残留；权限仅 owner。配置 25 人、排期明细 843/801/854。

## 正式项目与部署

- 新建项目「Ops Board 正式」ID `1KGqMNoCBlORTDejhmj82IlaJGO6qXGOVZ_JUK_FuIOkEcDvdxRD8RCmj`（Drive 权限仅 owner）。
- 推源码 → 建版本 `v1: 正式环境初始版本（P5 双项目隔离）` → 新建部署 `AKfycby28-7ZYtvmZRjNDSsFHQc4PTVwLBuClhQNZ2UnX7tIOyyy9QU7Ol8QXu4x5oQ34Ueh` @1。
- 主人完成首次 OAuth 授权。
- 同步注释改动后补发版本：测试 v46（@46）、正式 v2（@2），两边代码一致（77 个文件）。

## 正式表修正（经主人确认）

- OP List：插入 I「BSA期望」、J「10/13 Exp」（保留原 BSA Exp 值）、N「计划开始」；清 R1/S1 旧 New No. 与自增公式；A29、A110 清空重复编号后，运行 `runNumberingNow` 分配 870–874（A29=870、A110=871、A111=872、A112=873、A113=874），计数器 874。
- Closed OP：M 后插入 N–R 五列并写表头；A348=649、A349=648；透视表在 T2/W2。

## 触发器

正式项目调用 `installTriggers()` 安装 5 个触发器（均绑定正式表 `1Hrfn...`）：onSourceEdit（842277500171059200）、onSourceChange（7152383528070545408）、snapshotTick（2705433106290049024）、dailyJob（5242857286065455104，Asia/Shanghai 07:00）、digestTick（94961437004267520）。测试项目原有 5 个触发器未动。
