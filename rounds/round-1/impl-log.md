# Round 1 实现记录

- 时间：2026-12-15
- 执行人：看板开发（Trae），@author William.He
- 依据：`rounds/round-1/plan.md`（主人已确认，7 个待决定事项按计划里的建议执行）
- 线上版本：进入本轮时「Ops Board 测试」= v26；本轮完成后发布 v27（状态见第 6 节）

## 1. 改动文件

| 文件 | 改动 | 行数 | 说明 |
|---|---|---|---|
| `src/js_week_grid.html` | 新增 `axisLabelDay(node)`，`restoreAxisLabelMarkup` 改用它 | +21 / −5 | 把「标签 transform x → 那一天」的换算抽成一个函数，表头重写和点击判断共用同一份逻辑 |
| `src/js_header_mark.html` | 新增 `clickedAxisDay(src)`；`onHeaderClick` 改成先按点中的标签算日期，算不出来才用 `props.time` | +16 / −2 | K1 修复（方案 A）：点「日 13→」文字任意位置都打开 12/13，不再落到周一 |
| `src/Load.js` | 第 190 行注释补上「、parts」 | 1 行 | 计划 5.2：以线上为准，让本地和线上逐字一致 |
| `src/WorkCalendar.js` | 第 116 行注释改成「才算上班」 | 1 行 | 同上 |
| `src/MailAuthTest.js` | **删除** | −27 | 第 5 项。已核对 `authorizeMailTest`、`AUTH_TEST_MAIL` 全仓库无其它引用 |
| `handover/01-看板功能说明.md` | 第 10 节代码结构表删掉「可以删除 MailAuthTest」一行 | 1 行 | 文件已删，表里不再保留 |

没有改动的部分：`appsscript.json`（没有新增 OAuth 权限）、所有服务端 `.js` 逻辑、CSS、其它前端片段。

## 2. K1 修复说明

- 现象：勾选「显示全部日期」时，周日表头「日 13→」宽约 67 px，每天只有约 41 px，点文字中间弹出的是周一（12/14）的菜单。
- 原因：`onHeaderClick` 用 vis 的 `props.time`，它是按**点击 x 坐标**换算的（等于「点在哪一格」）；而周日标签是从自己格子左边缘开始写、向右溢出到周一格子上的，溢出区里「看到的文字」和「算出来的日期」不是同一天。
- 修法（方案 A）：点击时先用 `event.srcEvent.target.closest('#timeline .vis-time-axis .vis-text.vis-minor')` 找到点中的日期标签，再用该标签自己的 `transform` x 换算日期（复用 `js_week_grid.axisLabelDay`，内部仍用 `AXIS_PROBE_PX` 往右挪 1 像素）。点格子空白处、月份等非日期标签时返回空，仍然走 `props.time`，行为与 v26 一致。
- 为什么不选方案 B（缩短周日标签）：会改变主人已认可的 U9 表头外观，还要和 UX4-6 已有的「完整 → 省星期 → 圆点」降级逻辑叠加，规则更复杂，而且换个刻度/宽度仍可能溢出。
- 没有动的东西：`minorLabel` 的显示逻辑、「→」只在周日（UX4-5）、管理员判断、`TL.suppressClickUntil`（拖动松手那次单击不处理）、菜单定位。

## 3. 静态检查

| 检查 | 结果 |
|---|---|
| 新函数命名冲突 | 无（全 `src/` 只有新加的定义和调用） |
| 函数 ≤120 行 | `axisLabelDay` 8 行、`clickedAxisDay` 5 行、`onHeaderClick` 13 行 |
| 文件 ≤800 行 | `js_week_grid.html` 247 行、`js_header_mark.html` 356 行 |
| 魔法数字 | 没有新增，复用已有的 `AXIS_PROBE_PX` |
| 中文注释 / `@author` | 已写；文件头补了 K1 的说明 |
| 引用完整性 | `MailAuthTest.js` 删除后无残留引用；`handover/01` 表已同步 |

## 4. 本地与线上比对（clasp clone）

- 克隆目录：`%TEMP%\ops-live-20261215`（v26），统一换行后逐字节比较。
- 改动前：77 / 77，75 个一致，2 个仅注释不同（`Load.js` 第 190 行、`WorkCalendar.js` 第 116 行）。
- 改动后（未推送）：本地 76、线上 77；74 个一致；差异只剩本轮改的 `js_header_mark.html`、`js_week_grid.html`；线上多出 `MailAuthTest.js`（待推送后删除）。

## 5. 第 2 轮补审查结论（v26，2026-12-15）

报告：`rounds/round-1/review-v26-backfill.md`（只读审查，66 张 r2 截图逐张打开过）。

- **Verdict：需修改**，只有 1 条阻塞项——**K1 在 v26 上成立**（`js_header_mark.html` 用 `props.time` 取日期）。本轮已按方案 A 修掉，随 v27 发布，不另开一轮。
- 已核对没问题：D28 六条路径（冲突拒绝、N/O 写哪一列、多人取最晚、撤销、三条日志原因、风险清零）、5 个新接口的服务端权限、正式表拦截、第 1 轮 UX4-1~8 / N2 / S3 全部回收。
- 建议 7 条（都不阻塞）：R2-1 保存后悬浮卡的有效 ETA 不刷新、R2-2 手改发布日时 toast 的 ETA 用写入前的值、R2-3 撤销清空 N 后标记残留、**R2-4 r2-19 时间轴空白与「通过」对不上（需复跑，已加进测试清单 T12，复现即升级为阻塞）**、R2-5 r2-27a 拍不到候选、R2-6 一次性/调试函数留在线上（`maintenanceSyncRelease`、`debugReleaseMismatch`）、R2-7 日志原因文案带「（D28）」。
- 我的看法：R2-7 和现有代码风格一致（`Constants.js` 的「自动编号（D21）」「管理员移回 Developing（D20）」、`ConstantsP4.js` 的「（D23）」都在变更日志里），单改 D28 反而更乱，建议整批以后再统一，本轮不动。
- 处置：除 K1 外，其余建议按计划 5.3 留到 Round 2，本轮不改代码。

## 6. 发布（v27）与现场验证

1. K1 现场探测（v26，勾「显示全部日期」）：dayPx=34，vis 每两天才写一个日期标签，标签框 68 px；`日 13→` 标签框 542–610、文字 545–583。v26 点 554 → 12/13、576 → 12/14、587 → 12/14、606 → 12/14，K1 复现且比预估更严重。
2. `clasp push`（76 个文件；clasp 3.4.1 会删掉线上多余文件）→ 重新 `clasp clone` 确认线上 `MailAuthTest.js` 已消失 → `clasp version "v27: 修复周日表头点击落到周一（K1），删除 MailAuthTest"` = **版本 27** → `clasp deploy -i AKfycbxedk4Dl0KtwjfggtngjBr1E7lhkPPLC6-cpOYitJoMGZID91yxJtu8vuk_olkuAiKV-A -V 27 -d "Ops Board 测试"` → `clasp deployments` 确认：Ops Board 测试 @27、PD 看板 应用 @1、@HEAD 未动。
3. v27 验证：/exec 必须 `page.reload()` 才拿到新版本（首屏是缓存的 v26）。`typeof clickedAxisDay === 'function'`；点 `日 13→` 文字左 547 / 中 564 / 右 581 都打开 12/13，标签框右侧空白 606 → 12/14，`二 15` 文字 627 → 12/15；滚动窗口后 `日 20→` 文字 610 → 12/20。

补测、清理与基线核对见 `test-report.md`（T1–T12）。

## 7. 状态

- 代码改动：已完成并随 v27 发布。
- 本轮版本号：**v27**（2026-12-15 发布到「Ops Board 测试」）。
- 自测：静态检查 + v27 现场验证 + T1–T12（`test-report.md`）。
- 走查环境注意：这台 CDP Chrome（9222）同时被另一个会话共用，测试中出现过页面被切到别的网址、标签页被新建到未登录的隔离上下文；遇到「找不到 board frame」时用 `browser_tabs select` 切回已登录的标签页再继续。
