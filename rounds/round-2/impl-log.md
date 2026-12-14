# Round 2 实现记录

- 时间：2026-12-15
- 实现人：看板开发（Trae），@author William.He
- 依据：`rounds/round-2/plan.md`（含第 5 节已确认的决定）
- 线上版本：v28 → **v29**（2026-12-15）。v28 包含 7 个文件的改动；走查 T1 时发现「保存后先隐藏悬浮卡」在鼠标不动时仍会重现旧内容，改成「就地换内容」后发 v29

## 1. 代码改动

| 项 | 文件 | 改了什么 |
|---|---|---|
| R2-1 拖动后悬浮卡的 ETA 不刷新 | `js_schedule_edit.html` | 新增 `refreshSegmentTooltip`：用 `tooltipHtml(item, current.seg)` 重算标题并 `TL.itemSet.update({ id, title })`；`.vis-tooltip` 正在显示时把它的 `innerHTML` 也换成新内容（v29）。`saveScheduleQuiet` 保存成功后调用（撤销走同一条路径） |
| R2-2 / R1-1 手改发布日时 toast 用旧 ETA | `ScheduleWrite.js`、`DrawerWrite.js` | 新增 `manualReleaseEta_`（手填日期非空就用它；清空时按 `releaseColumnKey_` 规则回退到另一列或空）；`saveDrawerLocked_` 的 `manualRelease` 变量提升到 `if (plan)` 外，写完字段后用 `scheduleWarning_(plan.clean, manualReleaseEta_(...))` 覆盖 `scheduleResult.warning` |
| R2-3 撤销清空 N 后旗标残留 | `js_schedule_edit.html` | `refreshReleaseFlag` 增加 `else if (current) { TL.itemSet.remove(id); }`，有效发布日期为空时旗标立即消失 |
| R1-2 吸附回原位没有提示 | `js_schedule_edit.html`、`ConstantsUiWrite.js` | `onSegmentMove` 位置没变的分支在 `callback(null)` 后 `showToast(WT.DRAG_UNCHANGED)`；新增文案「位置没有变化」。不发请求、不进「保存中」 |
| R1-3 唯一管理员时的提示措辞 | `PeopleAdmin.js` | `validatePeopleInvariants_` 把访问者自身检查（删除 / 降级 / 改邮箱前缀）移到「至少一个管理员」之前，`NEED_ADMIN` 作为兜底留在后面；前端 `js_people_admin.html` 原本就是自身检查在前，未改 |
| R2-7 日志原因带决策号 | `ScheduleEtaSync.js` | 只改 `RELEASE_MAINTENANCE_REASON`，去掉「（D28）」；其他历史文案和变更日志第 146 行不动（方案 a） |
| R2-6 一次性 / 调试函数 | `handover/01-看板功能说明.md` | 第 11 节新增第 9 条：`maintenanceSyncRelease` / `debugReleaseMismatch` 的运行顺序与备份要求 |

## 2. 编码约束自查

| 项 | 结果 |
|---|---|
| 函数 ≤ 120 行 | 新增 `refreshSegmentTooltip`（6 行）、`hideStaleTooltip`（7 行）、`manualReleaseEta_`（11 行），`saveDrawerLocked_` 增加 4 行后仍远小于 120 行 |
| 文件 ≤ 800 行 | `js_schedule_edit.html` 557 行、`DrawerWrite.js` 91 行、`ScheduleWrite.js` 292 行、`PeopleAdmin.js` 425 行 |
| 魔法数字 | 无新增；v28 曾加过一个类名常量 `TOOLTIP_STALE_CLASS`，v29 已删掉 |
| 中文注释 / `@author` | 新增函数都有中文注释；文件头 `@author` 未变 |
| 语法 | 用 `new Function` 对改动的 JS 文件做过语法检查（node），全部 OK |

## 3. 本地与线上比对（clasp clone，推送前）

- 克隆目录：`%TEMP%\ops-live-r2-033737`，统一换行后逐字节比较。
- 结果：本地 76 / 线上 76（不含 `.clasp.json`），69 个逐字一致，差异恰好是 v28 要改的 7 个文件（`ConstantsUiWrite.js`、`DrawerWrite.js`、`PeopleAdmin.js`、`ScheduleEtaSync.js`、`ScheduleWrite.js`、`css_main.html`、`js_schedule_edit.html`）。**线上没有别人改过的痕迹**。
- v29 之前又比了一次：线上与本地只差 v28 的 7 个文件；v29 把 `css_main.html` 恢复成原样，最终净改动 6 个文件（不含 `css_main.html`）。

## 4. 发布（v28、v29）

1. `clasp push -f` → Pushed 76 files；`clasp version "v28: …"` → **Created version 28**；`clasp deploy -i AKfycbx… -V 28 -d "Ops Board 测试"`。
2. 走查 T1 发现 v28 的隐藏式刷新会重现旧内容 → 改成就地刷新，再 `clasp push -f` → `clasp version "v29: R2-1 悬浮卡改为就地刷新内容"` → **Created version 29** → `clasp deploy -i AKfycbx… -V 29`。
3. `clasp deployments`：Ops Board 测试 @29、PD 看板 应用 @1（未动）、@HEAD 未动。
4. 发布后 `/exec` 探针：`WT.DRAG_UNCHANGED` 为「位置没有变化」、`typeof TOOLTIP_STALE_CLASS === 'undefined'`，确认跑的是 v29。

走查与清理见 `test-report.md`。
