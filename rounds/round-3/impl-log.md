# Round 3 实现记录：按钮布局与操作区统一

- 时间：2026-12-15
- 实现人：看板开发（Trae），@author William.He
- 依据：`rounds/round-3/plan.md`（第 5 节四项决定全部按推荐执行）
- 线上版本：**v30**

## 1. 统一口径（U12）

- 按钮组间距统一用 `--btn-gap: 10px`；常用高度 `--btn-h: 30px`、`--btn-h-small: 26px`；主按钮最小宽度 `--btn-min-w: 64px`（小号按钮不设最小宽度）。
- 所有弹窗底部只有一个 `.form-actions` 操作区；`.modal-actions` 改成同一套规则。
- 次要操作在左、主要操作在右；一组最多一个主按钮。
- 修改型弹窗用「取消」，只读弹窗用「关闭」。

## 2. 改动清单

| # | 文件 | 改了什么 |
|---|---|---|
| 1 | `css_main.html` | `:root` 新增 4 个按钮变量；`.btn` 加 `min-height/min-width/line-height`；`.modal-actions` 与 `.form-actions` 同一套（`flex`、`flex-end`、`gap/margin-top` 用变量） |
| 2 | `css_dialogs.html` | `.drawer-foot`、`.card-actions`、`.sched-bar`、`.hdr-actions`、`.sched-line .act`、`.drawer-head` 的 gap 改用变量；`.btn-small` 加 `min-height/line-height`、不设最小宽度；`.form-actions` 用变量 |
| 3 | `css_admin.html` | `.ract` gap 改用变量；删掉 `.delay-box .sched-bar{margin-top:8px}` 覆盖 |
| 4 | `css_ux3.html` | 表头浮层 `.pop-row` 里的按钮不设最小宽度（行内紧凑） |
| 5 | `js_settings.html` | 弹窗底部统一为「关闭｜保存」；新增 `saveByTab`/`saveCurrent`/`syncSettingsSave`；三页把保存函数登记到 `saveByTab`，不再各自画 `.form-actions`；`settingsSaveButton` 改为 `runSettingsSave(ctx, error, work)`；数据源页没有保存动作时隐藏底部「保存」 |
| 6 | `js_people_admin.html` | 人员页「保存」登记到 `saveByTab`；「＋添加人员」留在正文（`.sched-bar`）；保存按钮的禁用/文案切到弹窗底部按钮；校验失败只显示错误，不锁死底部按钮 |
| 7 | `js_card.html` | 小卡片顺序改为「关闭｜打开详情」 |
| 8 | `js_admin_calendar.html` | 操作区移到「已有例外」列表之后；「关闭」改「取消」 |
| 9 | `js_meeting.html` | 「保存基线」去掉 `btn-primary`（只留「例会回顾」为主按钮） |
| 10 | `js_admin_panels.html` | 铃铛提醒顺序改为「查看 → 标记已处理 →（移回 Developing）」 |
| 11 | `js_state.html` | 「清除筛选」改 `btn btn-small` |

## 3. 编码约束自查

| 项 | 结果 |
|---|---|
| 函数 ≤ 120 行 | `syncSettingsSave` 5 行、`runSettingsSave` 14 行，其余只是局部替换 |
| 文件 ≤ 800 行 | `js_settings.html` 约 333 行、`js_people_admin.html` 约 300 行、`css_dialogs.html` 约 100 行 |
| 魔法数字 | 按钮尺寸与间距全部走 CSS 变量，没有新增散落数值 |
| 中文注释 / `@author` | 新函数有中文注释；文件头未改 |
| 语法 | 本轮 7 个含 JS 的 html 用 node `new Function` 检查，全部 OK |

## 4. 发布（v30）

1. 推送前 `clasp clone` 与本地比对：差异恰好是本轮 11 个文件，线上没有别人的改动。
2. `clasp push -f` → `clasp version "v30: 按钮布局与操作区统一（…）"` → **Created version 30**。
3. `clasp deploy -i AKfycbx… -V 30 -d "Ops Board 测试"`；`clasp deployments`：Ops Board 测试 @30、PD 看板 应用 @1（未动）、@HEAD 未动。
4. 发布后重新 `clasp clone` 抽查 `js_settings.html` 含 `syncSettingsSave`/`saveByTab`，确认版本内容是新的。

走查见 `test-report.md`。
