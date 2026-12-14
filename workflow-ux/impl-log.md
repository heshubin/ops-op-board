# 看板体验升级：实现记录

## 第 1 轮（2026-12-02）

依据 `workflow-ux/plan.md` 第 1–13 项和 `workflow-ux/decisions.md` 第 6 节。本轮之前没有 `review.json`，没有要处理的审查意见。改前的代码备份在 `src-v14-backup\`（和版本 14 相同）。

### 部署

- 新版本：**15**（说明「UX 升级：快照、乐观拖动、小卡片、窄信息栏、最大化」）。
- 「Ops Board 测试」（`AKfycbxedk…`）从版本 14 改为 15；「PD 看板 应用」仍是版本 1，没有动。
- /exec 上重新装了触发器：5 个（onSourceChange、onSourceEdit、snapshotTick 每分钟、digestTick、dailyJob），`productionTriggerCount` 为 0。没有新增 oauthScopes。

### 新建的文件

| 文件 | 内容 |
|---|---|
| `ConstantsUx.js` | 快照相关常量（SNAP_*、触发器处理函数名、每分钟间隔） |
| `Snapshot.js` | 快照的标记过时、判断过时、重建、读取，`snapshotTick`（R24）、`onSourceChange`，按快照人员表识别访问者（R25），`debugSnapshotState` |
| `Perf.js` | `debugBoardTiming` 分段计时 |
| `js_quiet.html` | 静默换数据、保存期间暂存、每分钟查版本号（U4）、「更新于」、骨架加载 |
| `js_card.html` | 单击小卡片、Esc 关闭顺序 |
| `js_maximize.html` | 最大化（原生全屏，不允许时页面内最大化），最大化时周卡片默认折叠 |
| `js_drawer_save.html` | 信息栏一次保存（`apiUpdateFields`）、字段闪「已保存」、后台更新后只修补信息栏 |

### 修改的文件

- 服务端：`Guard.js`（表格对象缓存，`withScriptLock_` 里标记快照过时）、`Config.js`（配置值缓存）、`SheetModel.js`（`readHeader_`、`readClosedArchived_`，U1）、`BoardData.js`（`buildBoardBase_` 和 `personalizeBoard_` 拆开，快照存公共部分、按访问者补权限字段）、`WebApp.js`（doGet 随页面下发启动数据，`apiGetBoardData` 读快照或现读，`apiBoardVersion`，`runApi_` 加 resolver 参数）、`Permissions.js`、`Triggers.js`、`Maintenance.js`（5 个触发器）、`WriteApi.js`（`apiUpdateFields`）、`ConstantsWrite.js`、`ConstantsUi.js`、`ConstantsUiWrite.js`。
- 前端：`index.html`、`js_main`、`js_api`（提示可带「撤销」按钮）、`js_state`（周卡片折叠状态，U5）、`js_write`、`js_kanban`（取消或失败时卡片立即放回）、`js_meeting`、`js_schedule_edit`（乐观拖动、撤销 R26、失败退回）、`js_dialogs`、`js_timeline`、`js_timeline_items`、`js_admin_load`（条块里不放延期标签，U7）、`js_admin_viewfix`、`js_admin_panels`、`css_main`、`css_dialogs`、`css_admin`。

### 和 plan 写法不同的地方

- `buildBoardBase_(board, showAll, version)` 带参数；快照版本号用重建开始的时间，只有比已发布的更新才写入，保证慢的旧重建不会覆盖新的。
- 管理员「显示全部」不走快照，每次现读表格。
- 时间轴高度同时设 vis 的 `height` 和 `maxHeight`，底部间距 24 改为 12：只设 `maxHeight` 时泳道少的情况下中间区只有 328 px。
- 图例收进「图例」按钮，滚动说明收成「ⓘ」悬停提示。

### 验证中发现并修好的问题

1. **不先选中直接拖不生效**（plan 第 6 项，4.2 第 1 条）：vis-timeline 7.7.3 的 `itemsAlwaysDraggable` 对没选中的条块不起作用，按下后收不到拖动手势；之前「第二次拖动没反应」也是这个原因（第一次能拖是因为双击打开信息栏时条块已被选中）。改法：鼠标移到可拖的条块上就选中它，移开时取消（拖动中不取消），vis 会在选中的条块上盖自己的拖动层；后台换数据后重新选中鼠标所在的条块。见 `js_timeline.html` `selectDraggableOnHover`、`restoreHoverSelection`。代价：悬停时条块多一圈选中的蓝色阴影。
2. 最大化时页面多出 3 px 滚动条：`body.tl-max main` 底部内边距改为 0。

### 检查

- 静态检查：每个 `.js` 跑 `node --check`；每个 `js_*.html` 的 `<script>` 用 `new Function` 解析，全部通过；各前端文件没有重名的顶层函数；所有文件不超过 800 行（最长 js_timeline.html 578 行、SheetModel.js 538 行）。
- 服务端对比：`debugLoad`、`closedDisplayed`、显示条目和 v14 相同（见 `timing.md` 第 2 节）。
- 计时和前端实测见 `timing.md`。要点：读快照约 1.2 s，现读 5.6–10.3 s；打开到第一个条块 3.3–3.7 s；冷启动骨架 0.37 s；拖动松手后 11–60 ms 停在新位置，表格写入 4–7 s；信息栏一次保存两个字段只调用一次 `apiUpdateFields`。
- 拖动必测（plan 4.2）：不先选中直接拖、换泳道（Tech Owner 和明细同步改为 Jun，撤销后改回 Chris Li）、撤销、冲突退回（用改旧本地版本号的方法模拟另一个标签页先保存）、拖完不弹信息栏和小卡片，都通过。
- 状态看板、风险清单、例会、时间轴四个标签页切换，console 没有错误；小卡片显示延期标签，条块里没有。
- 测试数据已恢复，并用 MCP 读表格确认：860 Jun 2026-12-02~12-13 10 天（Luke、Nikki 不变）；865 Chris Li 12-08~12-12；874 拖动时转成的明细行已删除（OP List 的计划开始、人天、Tech Owner 都是原值）；861 确认截止 12/5、预计发布 12/11、更新发布时间为空。

### 本轮没做的

- 业务角色检查（把 `配置!D2` 改成「业务」再改回）没有做，plan 里是可选项。
- plan 第 4 节的走查报告（`ux-test/2026-12-0X-ux-retest.md`、截图、配额核对、回归项逐项走查）没有写，留给走查步骤。

### 已知限制

- Apps Script 每次服务端调用固定 2–3 s，保存后表格实际写入仍要 4–8 s，只是界面不再等它。
- Apps Script 的网页 iframe 不允许原生全屏，最大化走页面内方式，浏览器自己的地址栏和标签栏还在。
- 后台换数据正好发生在「鼠标移到条块上」和「按下」之间时，这一次拖不动，移开再移回就行。
- 在浏览器窗口外松开鼠标时，vis 可能收不到松手事件，下一次拖动会接着上一次的状态，刷新页面恢复。
- 按默认推算的需求第一次拖动后会转成排期明细，撤销后明细行保留（R26）。

## 第 2 轮（2026-12-02）

依据 `workflow-ux/review.json`（CHANGES_REQUESTED，M1–M13）和 `review.md`、`ux-review.md`、`regression-review.md`、走查报告里的「未达标」项。改前的代码另存在 `src-v15-backup\`（和版本 15 相同），v14 备份没有动。

### 部署

- 新版本：**16**（说明「UX 第 2 轮：去删除✕、业务不可拖、信息栏冲突检测、换需求确认、Esc 焦点、工具栏短文字、小窗口折叠」）。
- 「Ops Board 测试」（`AKfycbxedk…`）从 15 改为 16（`list_script_deployments` 确认，更新时间 07:44:19Z）；「PD 看板 应用」仍是版本 1。
- 先推送到 HEAD，在 `/dev` 上做完下面的检查，再建版本。服务端文件只改了 `ConstantsUi.js`、`ConstantsUiWrite.js` 两个常量文件，没有改触发器、权限和写接口，没有新增 oauthScopes。
- 部署后 /exec 要约 1 分钟才换上新代码；之后新开标签页 3 次，到第一个条块 2384 / 2821 / 2875 ms，页面里有 `focusPanel` 和新文字，确认是版本 16。

### 改动的文件（13 个，+342 / −51 行，对 `src-v15-backup`）

| 文件 | 要点 | 对应 |
|---|---|---|
| `js_timeline.html` | `markDraggableItems` 加 `can(EDIT_SCHEDULE)`，条目级 `editable` 改成 `{ updateTime, updateGroup, remove: false }`（常量 `DRAG_EDITABLE`）；`selectDraggableOnHover`、`restoreHoverSelection` 没有改排期权限时不选中；`fitToolbar` / `toolbarWrapped`：工具栏换行时切到短文字（`◀`、`▶`、`⛶`，去掉「跳到」）；`updateEdges` 把伸出可视范围的条块文字限制在可见部分，照常出「…」；窗口缩放时重新判断周卡片自动折叠 | M1、M2、M12、M13 |
| `js_timeline_items.html` | 落在条块上的确认截止菱形加 `mk-on-bar`（`confirmOnBar`） | M13 |
| `css_main.html` | OP 号也能缩短带「…」，名称先缩；`mk-on-bar` 菱形移到条块上边沿；工具栏短文字样式；卡片和信息栏拿焦点时不画焦点框 | M12、M13、M6 |
| `js_dialogs.html` | `openDrawer`：同一条需求已开着就不重画（保留改动），换另一条且有未保存改动时先确认（`DISCARD_SWITCH_CONFIRM`）；`renderDrawer` 打开后 `focusPanel`；字段行加红字提示行（`def.remote`）；信息栏开关时 `fitToolbar` | M5、M6、M3、M12 |
| `js_drawer_save.html` | `patchDrawer` 拆成 `patchDrawerField`、`patchDrawerSchedule`：改过的字段保留打开时的原值，表格变了只红字提示「表格里已被他人改为 X，保存时会提示冲突」；保存报冲突后下一次后台更新才把原值换成表格值（`DR.rebase`，提示变成「再点「保存」会改成你填的值」）。明细改过时保存带 `SE.version`；表格明细变了提示，报冲突后换成表格里的最新明细并提示重新修改 | M3 |
| `js_schedule_edit.html` | `saveScheduleRows` 增加 `version` 参数，不再用后台换上的新条目的 `detailVersion` | M3 |
| `js_card.html` | `focusPanel`（`tabindex=-1` + `focus`）；Esc 处理拆成 `dialogOpen`、`closeTopLayer`，记下 Esc 关掉一层的时间 | M6、M10 |
| `js_maximize.html` | 最大化按钮带短文字；退出提示改成说明 Esc 顺序；原生全屏被退出时，如果这次 Esc 已关掉一层或卡片、信息栏还开着，只关这一层并保留页面内最大化，否则退出最大化 | M10、M12 |
| `js_admin_load.html` | `teamStripCollapsed`：用户没点过开关（`VS.teamChoice` 为 false）且窗口可视高度 < 760 px 时自动折叠；点开关时按当前看到的状态取反并记住 | M13 |
| `js_state.html` | 视图状态加 `teamChoice` | M13 |
| `css_dialogs.html` | 红字提示样式 | M3 |
| `ConstantsUi.js` | `TEAM_AUTO_COLLAPSE_BELOW_PX: 760`、`MAXIMIZE_SHORT`、`EXIT_MAXIMIZE_HINT`，`MAXIMIZE_HINT` 改短 | M10、M12、M13 |
| `ConstantsUiWrite.js` | `DISCARD_SWITCH_CONFIRM`、`REMOTE_*`、`SCHEDULE_REMOTE_*` 文字 | M3、M5 |

### 检查和结果

- 静态检查：每个 `.js` 跑 `node --check`，0 个失败；每个 `js_*.html` 的 `<script>` 用 `new Function` 解析，0 个失败；没有重名顶层函数；最长文件 `js_timeline.html` 680 行。
- 以下在主人的 Chrome（CDP）里对 `/dev`（HEAD，代码和版本 16 相同）实测，截图在 `ux-test/r2-impl/`，都打开看过：

| 项 | 做法 | 结果 |
|---|---|---|
| M1 删除✕ | 管理员「按人」视图，鼠标移到 865 上 | 选中（有拖动层）、`.vis-delete` 为 0；20 个可拖条块的 `editable` 都是 `{updateTime: true, updateGroup: true, remove: false}`，没有布尔 `true`（截图 01） |
| M2 业务不能拖 | `配置!D2` 改成「业务」，`fresh` 读一次后刷新页面，鼠标移到 865 上再拖 60 px | 可拖条块 0 个；悬停不选中、没有拖动层和✕；拖动只是整体平移时间轴，没有「保存中」、没有提示、表格不变（截图 09） |
| M4 技术角色 | `配置!D2` 改成「技术」 | 页头只有「＋ 新增需求」，没有手动排序、批量、日历、设置、铃铛；工具栏没有「显示全部」；可拖条块 20 个；拖 865 右移 → 5.7 s「排期已保存 撤销」→ 撤销 →「已撤销」，表格回到 Chris Li 12/08–12/12；信息栏 861 五个字段都可改、有排期明细（截图 07、08）。之后改回「管理员」，刷新后页头 5 个按钮、有铃铛 |
| M6 Esc | 刷新页面后（`document.hasFocus()` 为 false）第一下就双击 861 | 信息栏打开，焦点在 `#drawer`，Esc 关闭；单击出小卡片，焦点在卡片，Esc 关闭 |
| M5 换需求 | 861 改确认截止为 12/09（标「● 已改」、琥珀色边框）后双击 860 | 弹「有未保存的改动，确定放弃这些改动并打开另一条需求吗？」，取消后仍是 861、值 12/09；再双击 861 不重画、值还在；在 860 小卡片点「打开详情」同样先确认，确定后换成 860（截图 02，同时是 M7 要的未保存改动的信息栏） |
| M3 字段 | 861 信息栏把确认截止改成 12/09 不保存；另一处（`apiUpdateField`）把表格改成 12/06；后台现读 | 原值仍是 12/05，字段下红字「表格里已被他人改为 12/6，保存时会提示冲突」（截图 03）；点保存 → 提示「此需求已被他人修改，已刷新」，表格仍是 12/06；之后红字变成「…再点「保存」会改成你填的值」 |
| M3 明细 | 860 信息栏把 Jun 的天数 10 改成 11 不保存；另一处 `apiSaveSchedule` 给第一行加备注；后台现读 | 明细不重画，`SE.version` 仍是 c9749e75…，上方红字「排期明细已被他人修改，保存时会提示冲突」；点保存 → 冲突提示，明细换成表格里的最新明细并提示重新修改，表格里仍是 10 天和别人的备注 |
| M12 工具栏 | 1536×825，信息栏关 / 开 | 关：一行、完整文字；开：切短文字后仍是一行（高 29 px），时间轴中间区 510 px 和不开信息栏一样（截图 05） |
| M13 小窗口 | 视口 1280×720，`teamChoice` 为 false | 周卡片自动折叠，中间区 371 px（上一轮 328 px）；改回 1536×825 后自动展开，461 px（截图 06）；伸出左边的窄条块不再显示半截文字（截图 05 Luke Yang 只剩「◀」。**第 3 轮更正**：这句不对，走查截图 01、05、06–12、19、27 里仍是「◀ G」「◀ c」半个字，28 是「◀ C G..」；第 3 轮 R2-5 才改好）；季度视图那种窄条块现在以「…」结尾（截图 01、05「OP-289…」「负载90%…」） |
| 拖动回归 | 管理员拖 865 右移一天再撤销 | 松手 38 ms 标「保存中」，8.8 s「排期已保存 撤销」，没有✕、信息栏和小卡片；撤销后表格回到 12/08–12/12 |
| M9 原生全屏 | 用真实鼠标点「⛶ 最大化」，`Browser.getWindowForTarget` 看窗口 | 页面里 `document.fullscreenElement` 有值（两层 iframe 都允许），但 Chrome 窗口状态一直是 `maximized`，视口仍是 1536×825，中间区 606 px（截图 04）。被调试的 Chrome 窗口没有真正进入系统全屏，所以「地址栏和标签栏是否消失」在这个环境里看不到，需要主人在自己的窗口点一次确认 |
| M10 Esc 顺序 | 最大化后单击条块、按 Esc 两次 | 第一下关小卡片、仍在最大化；第二下退出最大化，中间区回到 510 px |

- 测试数据都已还原：861 确认截止 12/05（`apiUpdateField` 改回）；变更日志保留测试写入的记录（861 两行、860 明细两行、865 两次拖动和两次撤销）；860 明细回到 Jun 10 / Luke 5 / Nikki 3、备注为空、版本 c9749e75…（和测试前一致）；865 两次拖动都已撤销，表格是 Chris Li 12/08–12/12；`配置!D2` 回到「管理员」；`/dev` 那个源的 localStorage 恢复成测试前的值（按需求、周卡片折叠）。
- 浏览器：本步骤开的 `/dev` 标签页和 /exec 计时用的 4 个标签页都已关闭，Chrome 回到开始时的 6 个标签页。

### 回应的审查问题

| 编号 | 处理 |
|---|---|
| M1、M2、M3、M5、M6 | 已改并实测，见上表 |
| M4 | 已实测（技术、业务、管理员三种角色） |
| M7 | 截图 02 是未保存改动时的信息栏（「● 已改」、琥珀色边框、「保存」可点）。截图 12 说明的改正留给走查报告 |
| M8 | 本轮没有改 WR-02（排期明细的加人、拆分、平均分配）和 KB-01（状态看板拖卡片）的代码，只改了明细保存带的版本号；这两项的实际操作留给本轮走查步骤 |
| M9 | 结论统一为：Apps Script 的两层 iframe 允许原生全屏（`fullscreenElement` 生效），但在被调试的 Chrome 里窗口没有进入系统全屏，地址栏和标签栏是否消失要主人在真实窗口确认。验收值改为按页面内最大化算：1536×825 时中间区 606 px（默认折叠 510、展开 461）；原生全屏生效时会再多出约 135 px（屏幕 960 − 视口 825）。上一轮 timing.md、impl-log 里「iframe 不允许原生全屏」的说法不对，以这里为准 |
| M10 | 改了行为而不只是写说明：卡片或信息栏开着时按 Esc 只关这一层，原生全屏会被浏览器退出，但页面内最大化保留；再按一次 Esc 才退出最大化。按钮提示写明了这一点 |
| M11 | 没有改代码。新开标签页打开到第一个条块，本轮 /exec 实测 2.4–2.9 s（3 次），上一轮 3.0–3.4 s；Apps Script 固定开销还在，有时仍会略超 3 s，结论需要主人确认是否接受 |
| M12 | 已改，见上表 |
| M13 | 已改：小窗口自动折叠周卡片、窄条块带「…」、菱形移到条块上边沿 |

### 仍然存在的已知问题

- 可见宽度只有 30 px 左右的条块（伸出左边缘的一小截）只显示「◀」，没有文字，悬停提示和小卡片里能看到全名。
- 页面内最大化在 1536×825 下中间区 606 px，原生全屏在主人窗口里是否生效尚未确认（M9）。
- 冲突后明细会换成表格里的最新明细，用户在信息栏里对明细的改动要重新做（字段的改动会保留）。

## 第 3 轮（2026-12-02）

依据 `workflow-ux/review.json`（CHANGES_REQUESTED，R2-1–R2-10）和编排会话转来的主人要求（「在新增需求功能中，Function 怎么没有下拉数据可以选？在数据副本中 function 的值是可以带过来的。」）。改前的代码另存在 `src-v16-backup\`（59 个文件，和版本 16 相同），`src-v14-backup\`、`src-v15-backup\` 没有动。

### 部署

- 新版本：**17**（说明「UX 第 3 轮：信息栏合并保存、本地即时更新、明细已改标记、窄条块、提示延时、信息栏避开页头、新增表单下拉」）。
- 「Ops Board 测试」（`AKfycbxedk…`）从 16 改为 17（`list_script_deployments` 确认，更新时间 2026-12-02T20:54:41Z）；「PD 看板 应用」仍是版本 1，没有动。
- 先推送到 HEAD，在 `/dev` 上做完下面的检查，再建版本。部署后等 1 分钟打开 /exec，页面里有 `previewItemLocally`、`apiSaveDrawer`、`PILL_ONLY`、新增表单的 `clearError`，看板数据带 `fieldOptions`，确认是版本 17。
- 服务端新增 `apiSaveDrawer`（`DrawerWrite.js`）和 `fieldOptions`（`FieldOptions.js`），新增需求的写接口多了一步选项校验；没有改触发器和权限，没有新增 oauthScopes。

### 改动的文件（21 个，+863 / −121 行，对 `src-v16-backup`）

| 文件 | 要点 | 对应 |
|---|---|---|
| `DrawerWrite.js`（新） | `apiSaveDrawer(number, schedule, changes, reason)`：一把脚本锁里先做全部检查（`checkScheduleLocked_`、`checkFieldChanges_`，任何一项冲突都不写），再写明细（`writeScheduleLocked_`）、写字段（`writeFieldChanges_`），变更日志一次追加；有字段改动时才跑 `finishFieldChanges_` | R2-1 |
| `ScheduleWrite.js` | `saveScheduleLocked_` 拆成检查和写入两个可复用的函数；`syncOpListFromSchedule_` 同时更新 `model.grid.display`，让随后写字段时日志里的旧值是明细同步后的值（计划开始、Tech Owner 不会记错） | R2-1 |
| `WriteApi.js` | `updateFieldsLocked_` 拆成 `checkFieldChanges_`、`writeFieldChanges_`、`finishFieldChanges_`；`addItemLocked_` 在发编号前调用 `requireOptionValues_` | R2-1、下拉 |
| `FieldOptions.js`（新） | `readFieldOptions_`：读 OP List 第一条 Developing 行 B、E、G 列的 `getDataValidations()`，取下拉规则的值（`getCriteriaValues()`）；某列没有规则时用这一列已有值去重（`distinctColumnValues_`）。`requireOptionValues_`：值必须在选项里或者为空 | 下拉 |
| `BoardData.js` | `buildBoardBase_` 把 `fieldOptions` 放进看板数据，随快照缓存，不另调接口 | 下拉 |
| `js_drawer_save.html` | `saveDrawer` 只发一次 `apiSaveDrawer`；发出前调用 `previewItemLocally`，保存中底部提示「时间轴已更新，正在写入表格…」（`SAVE_PROGRESS`）；成功 `finishItemLocally`，冲突或失败 `restoreItemLocally` | R2-1、R2-2 |
| `js_local_item.html`（新） | 按信息栏里的新明细、新字段在本地重建这条需求的段（id 和服务端一致：`itemId:source:index`），条块标 `is-saving`（`LOCAL_SAVING`）后 `renderActiveView`；没有明细时，计划开始和有效 ETA 都有才重建默认计划段；人还没有泳道时临时建 `lane:local:` 泳道 | R2-2 |
| `js_schedule_edit.html` | 去掉 `saveScheduleRows`（信息栏统一走 `apiSaveDrawer`）；`refreshScheduleMark`：`SE.dirty` 时「排期明细」标题旁显示「● 已改」、编辑区琥珀色边框；保存后 `flashScheduleSaved` 闪「已保存」 | R2-4 |
| `js_dialogs.html` | 排期明细标题改成 `h3.sched-title` 带标记位；`placeDrawerBelowHeader`：信息栏 `top` 等于页头底边（46 px，最大化时 0），滚动、缩放、打开信息栏、进出最大化时重算 | R2-4、R2-7 |
| `js_timeline.html` | tooltip 加 `delay`；`updateEdges` 用 `barTextFit` 和 `measuredWidth`（OP 号、Adhoc 标签宽度缓存在 `dataset`）按可见宽度给 `.it` 加 `text-off`（只留箭头）、`nm-off`（只留 OP 号）、`pill-only`（Adhoc 只留标签）；常量 `EDGE_ARROW_PX`、`BAR_MIN_OP_PX`、`BAR_MIN_NAME_PX`（40）、`BAR_ITEM_GAP_PX`、`BAR_FIT`、`BAR_ROUNDING_TOLERANCE_PX`（1） | R2-5、R2-6、R2-9 |
| `js_timeline_items.html` | 本地重建段时复用的 id、类名拼法 | R2-2 |
| `js_card.html`、`js_maximize.html` | 小卡片开着时 `body.card-open`；进出最大化后 `afterMaximizeChanged` 重算信息栏位置 | R2-6、R2-7 |
| `js_kanban.html` | 放卡片后调用 `beginQuietSave`，卡片加 `is-saving` 和「保存中」标签，结束时 `endQuietSave` / `flushPendingData` | R2-10 |
| `js_add_form.html` | Function、Project Owner、状态改成下拉，选项来自 `fieldOptions`；Project Owner 显示「全名（原值）」；会进 Developing（填了 Priority 或选了 Developing）却没选 Function 时友好提示（`ADD_FUNCTION_NEEDED`），改了任一项就清掉提示；表单底部说明「选项和 OP List 表格里的下拉选项一致」 | 下拉 |
| `css_main.html`、`css_dialogs.html` | `pill-only`、`text-off`、`nm-off` 样式；`body.card-open` / `body.tl-pressing` 时隐藏 `.vis-tooltip`；`body.drawer-open .toast` 移到信息栏左边；明细标记、看板卡片「保存中」样式 | R2-4–R2-7、R2-10 |
| `ConstantsUi.js` | `TOOLTIP_DELAY_MS: 900` | R2-6 |
| `ConstantsUiWrite.js` | `ACTIVE_KINDS`、`CONFIRMED_KINDS`、`PERSON_SEPARATOR`、`OPTION_KEYS`；文字 `ADD_OPTION_NONE`、`ADD_FUNCTION_NEEDED`、`ADD_OPTION_HINT`、`SAVE_PROGRESS` | 多项 |
| `ConstantsWrite.js` | `OPTION_INVALID_PREFIX`、`OPTION_INVALID_MIDDLE`（「X 不在表格的下拉选项里：Y」） | 下拉 |
| `index.html` | 在 `js_drawer_save` 后引入 `js_local_item` | R2-2 |

### 新增表单下拉：写回表格的值

OP List 只有 B（Function，19 个值）、E（Project Owner，16 个值）、G（状态，9 个值）三列有数据验证规则，其他列（含 F 的 OP No.）没有。

| 字段 | 界面 | 写进表格的值 |
|---|---|---|
| Function | 下拉，选项是 B 列规则的值，可选「（不填）」 | 规则里的原值，例如 `ICQA` |
| Project Owner | 下拉，选项是 E 列规则的值，显示「Claire Zhao（Claire）」；规则里有配置页没有的人（`Chirs`、`Waylon`、`Leah`）就显示原值；业务人员在规则里就能选 | 规则里的原值，例如 `Claire`，和表格里已有数据一致 |
| 状态 | 下拉，新增只给 1–5，并且只留 G 列规则里也有的 | 规则里的原值，例如 `1.需求中` |
| Tech Owner | 文本框加候选（`people-list`，显示全名），因为可以多人，没有做成单选 | 配置页的姓名，多人用 `/` 隔开，例如 `Luke/Jun` |
| OP No. | 文本框 | 原样写入（没有规则） |

信息栏的状态下拉也改用 G 列规则的值（`fieldOptionsOf`）。服务端 `requireOptionValues_` 在发编号前校验：Function、Project Owner、状态的值必须在选项里或者为空，否则报「Function 不在表格的下拉选项里：XYZ」，不写表格、不占编号。

### 检查和结果

- 静态检查（最后一次，62 个文件）：每个 `.js` 跑 `node --check`，0 个失败；每个 `.html` 的 `<script>` 用 `new Function` 解析，0 个失败；没有重名顶层函数；没有文件超过 800 行（最长 `js_timeline.html` 约 740 行）；全部是 LF 换行。
- 以下在主人的 Chrome（CDP）里对 `/dev`（HEAD，代码和版本 17 相同）实测，截图在 `ux-test/r3-impl/`（01–20），每张都用 read_file 打开看过：

| 项 | 做法 | 结果 |
|---|---|---|
| R2-1、R2-2 合并保存 | 860 信息栏改排期明细（加 Chris Li）和确认截止，点「保存」 | 只发一次 `apiSaveDrawer`（185 ms 发出）；243 ms 时间轴上出现 Chris Li 的新条块并标「保存中」；7190 ms「已保存」，7125 ms 开始后台 `apiGetBoardData`。第 2 轮同样操作 14.8–15.5 s，时间轴约 20 s（截图 01–03） |
| R2-1 冲突 | 另一处 `apiUpdateField` 先把 861 确认截止改成 12/5，再在信息栏保存 | 302 ms 显示预览条块，2933 ms 退回并提示「此需求已被他人修改，已刷新」，表格没有被覆盖；之后红字「表格里已被他人改为 12/5，再点「保存」会改成你填的值」（截图 04–06） |
| R2-8 最大化 + 信息栏 | 最大化后双击 861，改预计发布并保存 | 信息栏 top 0；250 ms 时间轴显示新位置，5840 ms「已保存」，提示在信息栏左边（截图 07、08） |
| R2-4 明细标记 | 改明细一天不保存 | 「排期明细 ● 已改」、编辑区琥珀色边框，保存后闪「已保存」（截图 01、06） |
| R2-5 窄条块 | 默认 4 周、2 周、季度视图逐个检查 `.it` 的类和可见子元素 | 默认视图 4 个伸出左边的条块（可见 1–54 px）只留箭头；季度视图窄条块分别是只留 OP 号、`OP 号 + 名称…`、Adhoc 只留「Adhoc」标签；没有一个条块显示半个字（截图 17–20） |
| R2-6 悬停提示 | 鼠标停在条块上计时；单击出小卡片 | 提示 951 ms 才出现（延时 900 ms）；小卡片开着时不显示提示（截图 13、14） |
| R2-7 页头 | 打开信息栏 | 信息栏从页头下方 46 px 开始，页头「更新于」「正在更新…」和刷新按钮可见；提示移到信息栏左边（截图 02、06） |
| R2-10 状态看板 | 卡片拖到另一列（HTML5 拖放事件） | 卡片虚线框、「保存中」，7783 / 7090 ms 保存完（截图 16） |
| 拖动回归 | 865 右移一天再撤销（从松手开始计时） | 松手 22 ms 停在新位置并标「保存中」；7008 ms「排期已保存 撤销」；没有信息栏和小卡片；点撤销 8.4 s「已撤销」，明细回到 Chris Li 12/08–12/12、版本 fe404388840bfd31（截图 15）。拖到周一（隐藏的周日、周一）会顺延到下一个工作日，等于没动时条块退回原位，这是原有规则 |
| 下拉：选项 | `apiGetBoardData({fresh:true})` 8670 ms | `fieldOptions` 三列都是 `fromRule: true`（截图 09） |
| 下拉：提示 | 填 Priority 不选 Function 点「添加」，再选 Function | 红字「这条需求会放进 Developing…请先选择 Function」；选了 Function 后红字立即消失（截图 10、11；截图 11 拍于加「改了就清提示」之前，红字还挂着，之后已复测） |
| 下拉：服务端校验 | 直接调用 `apiAddItem`，func 为 `XYZ` | 报「Function 不在表格的下拉选项里：XYZ」，表格不变 |
| 下拉：真实新增 | 表单填 Function ICQA、Project Owner Claire、状态 1.需求中、确认截止 12/3 后添加 | 拿到编号 877，OP List 第 122 行 B=ICQA、E=Claire、G=1.需求中、H=12/3/2026，B、E、G 的下拉规则都还在（截图 12） |

- 测试数据都已还原（现读确认）：860 明细版本 c9749e75dc86cbcc、确认截止 12/3、Tech Owner Jun/Luke/Nikki、人天 18；861 确认截止 12/5、ETA 12/11、ETA 更新时间为空；865 Chris Li 12/08–12/12、版本 fe404388840bfd31、3.待开发、人天 4.5。测试新增的 877 所在的第 122 行已在表格界面里右键「删除行」删掉（`google-sheets batch_update` 报 `[WinError 10053]`，改用界面）；编号 877 已被计数器用掉，下一条新增从 878 起。变更日志保留测试写入的行（审计记录）。
- 浏览器：本步骤开的 `/dev` 标签页（最后用来核对 /exec）已关闭，只剩测试副本表格；看板源的 localStorage 视图改回「按人」「4 周」、12/1–12/26。
- 走查报告 `ux-test/ux-retest-report.md` 已按 R2-3、R2-5、R2-8 改正：第 1、3 节把信息栏保存和超过 15 秒的负载更新列为未达标并写明差距；第 8 节补了左边缘半个字的更正；新增第 11 节「待主人确认的事项」。

### 回应的审查问题

| 编号 | 处理 |
|---|---|
| R2-1 | 已改：新接口 `apiSaveDrawer` 一把锁里先存明细再存字段，「已保存」从 14.8–15.5 s 降到 7.2 s（一次服务端调用的固定开销），保存期间底部显示进度。没有采用「两个接口并行发」，因为明细会同步计划开始和 Tech Owner，两次调用抢锁时字段的冲突检查会误报 |
| R2-2 | 已改：点保存后 0.24–0.30 s 时间轴出现新条块（标「保存中」），失败或冲突时退回 |
| R2-3 | 已改走查报告第 1、3 节 |
| R2-4 | 已改，截图 01 |
| R2-5 | 已改代码，并改正本记录第 2 轮 M13 那一行和走查报告第 8 节；伸出左边的 Adhoc 窄条块原来是空的，本轮加了「只留 Adhoc 标签」一档 |
| R2-6 | 两种都做了：tooltip 延时 900 ms，小卡片开着和按下鼠标时隐藏 |
| R2-7 | 已改：信息栏从页头下方开始，提示移到信息栏左边 |
| R2-8 | 清单合并在走查报告第 11 节；最大化 + 信息栏保存已补测 |
| R2-9 | 已改：`BAR_ROUNDING_TOLERANCE_PX = 1` |
| R2-10 | 已改 |

### 仍然存在的已知问题

- 信息栏「已保存」约 7 s、拖动写入约 7 s，都是一次 Apps Script 调用的固定开销（`ping` 2.5–3.7 s）加开表格、锁、写日志；界面不等它，但「已保存」本身没法再快很多。
- 走查报告第 11 节的 4 项要主人确认：原生全屏、偶尔 3.2 s 的打开时间、状态看板真实鼠标拖放、周卡片自动折叠规则。
- 新增表单的下拉选项随快照缓存：表格里改了下拉规则以后，要等下一次快照重建（每分钟检查）或点「刷新」才会出现在表单里。
