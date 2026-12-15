# Round 3 计划：按钮布局与操作区 UI 校准

- 编写时间：2026-12-15
- 编写人：看板开发（Trae），@author William.He
- 起因：主人点开「设置」发现「保存」和「关闭」竖着排。全项目盘点后确认这是「页内保存 + 弹窗底部关闭」两套容器叠出来的，并且同类问题还有多处（间距 4/6/8/10/12 并存、主按钮左右混用、同一功能两种尺寸、「关闭」「取消」措辞不统一）。
- 依据：本轮的全项目只读盘点（`src/` 全部 html/js + 4 个样式文件）
- 本轮不做：数据逻辑、权限、拖拽、发布规则；只改样式与按钮容器/顺序/文案
- 当前线上：「Ops Board 测试」= v29；本轮改完发 **v30**

---

## 0. 盘点结论（做哪些）

| # | 问题 | 典型位置 |
|---|---|---|
| 1 | 「保存」在页内、 「关闭」在弹窗底部，两个右对齐单按钮竖排 | `js_settings.html:196`、`:236`、`js_people_admin.html:38` + `js_settings.html:61` |
| 2 | 操作区容器五套并存：`.modal-actions` / `.form-actions` / `.drawer-foot` / `.card-actions` / `.sched-bar` | `css_main.html:202`、`css_dialogs.html:21/73/74/89` |
| 3 | 按钮组间距 4 / 6 / 8 / 10 / 12 并存 | `.act`(4)、`.ract`/`.pop-row`(6)、`.hdr-actions`/`.drawer-foot`/`.card-actions`(8)、`.form-actions`/`.modal-actions`(10) |
| 4 | 主按钮左右混用：小卡片「打开详情」在左，其余在右 | `js_card.html:117` |
| 5 | 同一功能两种尺寸：页头刷新用 `.btn`，最大化工具栏刷新用 `.btn-small`；「清除筛选」用 `.btn`，工具栏同类用 `.btn-small` | `index.html:34`、`js_maximize.html:117`、`js_state.html:198` |
| 6 | `.btn` 与 `.btn-small` 差 6px 高，且没有 `min-height` / `min-width`；文案从「保存」切「保存中…」时按钮宽度跳 | `css_main.html:35`、`css_dialogs.html:76`、`js_settings.html:264`、`js_dialogs.html:357` |
| 7 | 文案「关闭」/「取消」混用 | 日历、负载明细、设置用「关闭」；新增/延期/重新打开/确认框用「取消」 |
| 8 | 两个 primary 并排 / primary 夹在中间 | 例会页头「例会回顾」「保存基线」（`js_meeting.html:49`、`:63`）；铃铛提醒 `.ract` 中间是 primary（`js_admin_panels.html:113`） |
| 9 | 信息栏正文按钮左对齐、底部按钮右对齐，同一面板两种对齐 | `js_admin_panels.html:245`、`js_archived.html:105`、`js_schedule_edit.html:270` 对比 `js_dialogs.html:346` |
| 10 | 日历弹窗操作区在「已有例外」列表之前，按钮组不在弹窗最底部 | `js_admin_calendar.html:204-214` |

---

## 1. 统一规范（本轮落地口径）

### 1.1 操作区

- 所有弹窗底部只留**一个**操作区，类名统一为 `.form-actions`（`.modal-actions` 合并进来，保留别名以兼容现有渲染）。
- 规则统一为：`display:flex; justify-content:flex-end; align-items:center; gap:var(--btn-gap); margin-top:var(--btn-gap)`。
- 新增 CSS 变量（放在 `css_main.html` 的 `:root`）：`--btn-gap: 10px`、`--btn-h: 30px`、`--btn-h-small: 26px`、`--btn-min-w: 64px`。所有按钮组间距改用 `var(--btn-gap)`。

### 1.2 顺序与主次

- **次要操作在左，主要操作在右**（全站统一）。
- 修改型弹窗：`取消 → 保存/添加/重新打开`。
- 只读或查看型：只有「关闭」。
- 一个操作区最多一个 primary；出现两个 primary 的场景（例会页头）只留一个。
- 小卡片（`js_card.html`）：改成 `关闭 → 打开详情`。

### 1.3 设置弹窗

- 页内不再各画一条操作区；三页的保存动作收进弹窗底部同一行：`关闭 → 保存`。
- 「数据源」页没有保存动作，底部「保存」隐藏或禁用（本轮选隐藏）。
- 实现方式：`ctx.saveCurrent` 指向当前页的保存函数（`renderSettingsPane` 时登记），底部「保存」调它；切页时同步显隐与禁用状态。原页内「添加人员」保留在人员页正文（它是页面内容操作，不是保存）。

### 1.4 尺寸与文案

- `.btn` 加 `min-height: var(--btn-h)`、`min-width: var(--btn-min-w)`；`.btn-small` 加 `min-height: var(--btn-h-small)`，两者都设 `line-height` 让文字垂直居中。
- 「保存」↔「保存中…」不改宽度：用 `min-width` 兜住。
- 文案：修改型弹窗统一「取消」；只读弹窗保持「关闭」。日历弹窗的「关闭」改成「取消」（它同时有「添加」这个修改动作）。
- 信息栏正文里的操作按钮（修改延期、重新打开、＋添加/平均分配）：不改行为，只把容器改成右对齐的一组（新增 `.drawer-actions`，与 `.form-actions` 同一套规则）。

---

## 2. 改动清单

| # | 文件 | 改什么 |
|---|---|---|
| 1 | `css_main.html` `:root`、`:35`、`:202` | 新增 4 个按钮变量；`.btn` 加 min-height/min-width/line-height；`.modal-actions` 与 `.form-actions` 合并成一套规则 |
| 2 | `css_dialogs.html:21/73/74/76/89` | `.drawer-foot`、`.card-actions`、`.sched-bar`、`.btn-small` 改用变量；`.form-actions` 改为引用同一规则；新增 `.drawer-actions` |
| 3 | `css_admin.html:76/100` | 删掉 `.delay-box .sched-bar` 的 `margin-top:8px` 覆盖；`.ract` gap 改用变量 |
| 4 | `css_ux3.html:29` | `.pop-row` gap 改用变量 |
| 5 | `js_settings.html:57-61`、`:196`、`:236`、`:264-279` | 底部操作区改为 `关闭 → 保存`；保存函数登记到 `ctx.saveCurrent`；三页不再自建 `.form-actions` |
| 6 | `js_people_admin.html:31-38` | 同上（该页「＋添加人员」留在正文）；保存登记到 `ctx.saveCurrent` |
| 7 | `js_card.html:107-118` | 顺序改为 `关闭 → 打开详情` |
| 8 | `js_admin_calendar.html:204-214` | 操作区移到「已有例外」列表之后；「关闭」改「取消」 |
| 9 | `js_meeting.html:49/63` | 「保存基线」去掉 `btn-primary`，只留「例会回顾」为 primary |
| 10 | `js_admin_panels.html:110-116` | 铃铛提醒顺序改为 `查看 → 标记已处理 →（移回 Developing，primary）」 |
| 11 | `js_state.html:198` | 「清除筛选」改 `btn btn-small` |
| 12 | `js_maximize.html:117` | 刷新按钮保持 `.btn-small`（与工具栏一致），页码/更新于文字顺序不动 |

> 说明：`js_admin_panels.html:245`、`js_archived.html:105`、`js_schedule_edit.html:270` 只换容器类（`.sched-bar` → `.drawer-actions` 或加右对齐类），不动按钮本身与事件。

## 3. 验收标准

- 设置弹窗四个页：底部只有一行「关闭｜保存」；数据源页没有保存；保存按钮切换「保存中…」宽度不跳；人员页「＋添加人员」仍在正文。
- 日历弹窗：按钮组在「已有例外」列表之后，顺序「取消｜添加」。
- 小卡片：左「关闭」右「打开详情」。
- 例会页头：只有一个蓝色主按钮。
- 铃铛提醒：主按钮在最右。
- 全站按钮组间距一致（10px），`.btn` / `.btn-small` 在同类场景高度一致，没有竖排两个单按钮。
- 不回归：新增需求、修改延期、重新打开、批量处理、信息栏保存、拖动、撤销、设置保存、人员保存、日历标记全部照常；三种角色的按钮可见性不变。

## 4. 测试与发布

- 发布 v30（`clasp push` → `version` → `deploy` → `clasp deployments`）。
- 走查截图（`rounds/round-3/screens/`，逐张打开看）：设置四页、日历、新增、延期、重新打开、小卡片、信息栏、例会、铃铛、工具栏、页头，各 1 张；对比 v29 的同类截图确认没有意外变化。
- 走查时用 [TEST] 数据只读打开各弹窗，不写表；如需保存验证，用 Round 2 同样的 `[TEST]` 行，测完删除并核对基线。
- 记录：`rounds/round-3/impl-log.md`、`test-report.md`、`review.md`；更新 `handover/02`、`decision-traceability`（新增一节 U12 按钮规范）、`README`（v30）。

## 5. 已确认的决定（2026-12-15 主人答复）

1. 设置弹窗：**底部一行「关闭｜保存」**，三页保存收进底部，数据源页隐藏保存。
2. 尺寸：**给 `.btn/.btn-small` 加统一 min-height/min-width**（30 / 26，主按钮最小 64）。
3. 文案：**修改型用「取消」、只读用「关闭」**；日历弹窗改「取消」。
4. 范围：**例会双 primary、铃铛主按钮位置、清除筛选尺寸三处一并做**。
