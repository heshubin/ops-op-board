# Ops × Tech 看板体验升级：实现计划

- 作者：William.He（计划整理：Kiro）
- 日期：2026-12-02
- 依据：`ux-test/2026-12-02-ux-review.md`（下称 ux-review）、`workflow-ux/decisions.md`（主人已定稿，下称 decisions）、设计文档 D1–D23、`workflow/plan.md` 第 1 节 Q1–Q8 和 R1–R23。decisions 第 6.3 节又补了 R24–R26。
- 范围：只改 `d:\code\kiroWP\docs\active\ops-op-board\src\`，只推送到 Apps Script 项目 `1T__5Fh_EXh6qlZsos_48W78pkuaIPQAiaY4_k5I_S8w6O_At8IWFd_SC`，只更新部署「Ops Board 测试」。不碰「PD 看板 应用」，不读写正式表 `1HrfnB-…`，`src-v14-backup\` 不要改。
- 顺序：按 ux-review 第 6 节，先速度，再拖动，再点击和信息栏，最后布局（含最大化）。每一项做完都能推送、页面都能用。

## 0. 工作方式（每一项都按这个做）

- **写文件**：含中文的文件只用 `fs_write` / `str_replace`，禁止 PowerShell 写文件。每个文件开头写说明和 `@author William.He`。新常量放常量文件，不写裸数字。函数不超过 120 行，文件不超过 800 行。
- **静态检查**（推送前必跑，PowerShell，命令沿用 `workflow/plan.md` 第 3 节）：
  1. `Get-ChildItem d:\code\kiroWP\docs\active\ops-op-board\src\*.js | ForEach-Object { node --check $_.FullName; if ($LASTEXITCODE) { "FAIL $($_.Name)" } }`，不能有 FAIL。
  2. `node -e "const fs=require('fs'),p=require('path');const d=process.argv[1];let bad=0;for(const f of fs.readdirSync(d).filter(n=>n.endsWith('.html'))){const s=fs.readFileSync(p.join(d,f),'utf8');for(const m of s.matchAll(/<script>([\s\S]*?)<\/script>/g)){try{new Function(m[1])}catch(e){bad++;console.log(f+': '+e.message)}}}console.log(bad?'FAIL':'OK');process.exitCode=bad?1:0" d:\code\kiroWP\docs\active\ops-op-board\src`，必须输出 OK。片段里的 `<script>` 不带属性。
  3. `Get-ChildItem d:\code\kiroWP\docs\active\ops-op-board\src\* | ForEach-Object { "{0} {1}" -f (Get-Content $_.FullName -Encoding UTF8).Count, $_.Name }`，每个文件都不超过 800 行。
- **推送**：`google_workspace` 的 `manage_script_content`（`action: update`、`merge: true`，`user_google_email: william.he@yamibuy.com`），每次传改过的文件。文件名去掉扩展名，`.js` 用 SERVER_JS，`.html` 用 HTML，新文件同样处理。`source` 必须和本地文件完全一致。遇到 503 等 1 分钟再试。返回「ACTION REQUIRED」时，用 warning 暂停，并附上返回的网址。
- **开发中验证**：用 HEAD 部署的 `/dev` 链接看最新代码，地址是 `https://script.google.com/a/macros/yamibuy.com/s/AKfycbz0ABw15EiZHI3QrFkZmigN3HjQnRT6q1jjiGzsMttP/dev`，要以 `list_script_deployments` 的返回为准。用 Playwright `browser_run_code_unsafe`，在 `page.frames()` 里找含 `#timeline` 的 frame，在 frame 里用 `google.script.run` 调用函数。维护函数都有 `requireAdmin_()`，只有 William 能跑通。测完关掉 Playwright 新开的标签页。
- **授权**：本计划不新增 `oauthScopes`。CacheService、PropertiesService、`Utilities.gzip`、分钟级和 onChange 触发器都在现有的 `script.scriptapp`、`spreadsheets` 范围内。如果仍然弹授权，用 warning 暂停，告诉主人：打开 Apps Script 编辑器 → 左侧文件选 `Maintenance.js` → 工具栏函数下拉选 `installTriggers` → 点「运行」→ 选 william.he@yamibuy.com →「允许」。
- **测试数据**：只用 Project Name 以 `[TEST]` 开头的已有测试需求（例如 860、861、865–875）。不要拖动或修改真实需求。

## 1. 第 4 节问题逐项处理

| ux-review 第 4 节问题 | 处理 | 计划项 |
|---|---|---|
| 加载：打开 17 秒，保存后又 17 秒 | 服务端快照 + doGet 直接带数据；保存后只更新那一条，汇总在后台静默更新 | 1–5 |
| 拖动：松手先跳回原位，20 秒后才到新位置 | 松手停在新位置、标「保存中」，失败退回并提示原因，成功提示带「撤销」 | 6 |
| 拖动：要先点中才能拖 | 实测 v14 的 `itemsAlwaysDraggable` 已生效（decisions 1-5），保留这一设置。「跳回」解决后，这个感受也就没有了。走查时验证不先点选直接拖 | 6 |
| 点击：点一下弹出大信息栏 | 单击弹小卡片；双击或点「打开详情」才打开信息栏；拖完不弹任何东西 | 6、7 |
| 信息栏：640 像素、盖住时间轴、每个字段单独保存 | 宽 420 像素，时间轴相应变窄；整张表单一个「保存」，改过的字段标记；Esc 关闭 | 8 |
| 保存提示：信息栏重画，像是信息又变了 | 保存后只在改过的字段上闪「已保存」，信息栏不整体重画 | 8 |
| 时间轴高度只有约 320 像素 | 时间轴撑满剩余高度；周卡片可以折叠；图例收进「图例」按钮；最大化 | 9、11 |
| 工具栏：「只看 Adhoc」被截掉 | 筛选条和工具栏放不下时换行，标签不截断 | 9 |
| 条块文字溢出到相邻条块 | 条块只放（Adhoc 标签）OP 号和名称，超长省略，悬停看完整；越界标记改成条块内的小箭头 | 10 |
| 负载底色刺眼 | 泳道里的超载底色调到很浅，只在泳道头的负载方块标红 | 10 |
| 等待反馈：只有遮罩 | 读数据时用占位骨架；页头显示「更新于 hh:mm」和「正在更新…」；后台刷新时不挡操作 | 5 |
| 截图里看到的：背景色块多 | 计划窗口底色、超载底色调淡；放假斜纹和加班列不变（D13） | 10 |
| 截图里看到的：右边缘「12/19 ▶」堆叠 | 同「条块文字溢出」 | 10 |
| 截图里看到的：图例占两行 | 图例收进工具栏的「图例」按钮 | 9 |

## 2. 最大化方案

- **能不能用浏览器原生全屏**：可以。decisions 1-6 实测，两层 iframe 都带 `allow="fullscreen *"`，看板 frame 里 `document.fullscreenEnabled === true`。必须由一次点击触发。
- **进入**：时间轴工具栏最右边加「⛶ 最大化」按钮。点击后做两件事：
  1. 给 `body` 加 `tl-max` 类，页面内最大化：隐藏页头、标签页、待排期，时间轴卡片铺满。
  2. 对 `document.documentElement` 调用 `requestFullscreen()`，进入原生全屏。调用失败或被拒绝时，只做页面内最大化，不报错。
- **退出**：有三种方式。
  1. 按钮变成「退出最大化」，点击退出。
  2. 原生全屏时按 Esc。浏览器先自己退出全屏，`fullscreenchange` 事件里同步去掉 `tl-max`，所以 Esc 一次就完全退出。
  3. 只有页面内最大化时，按 Esc 退出。如果小卡片或信息栏开着，Esc 先关它们。
  - 另外，切到其他标签页时也会自动退出。
- **全屏时保留的工具**，都在一行工具栏里，放不下时换行：
  - 分组（按人 / 按需求）
  - 缩放（2 周、4 周、8 周、季度）
  - 上一周、今天、下一周、跳到
  - 筛选：整条筛选栏移进最大化区域，筛选不用退出
  - 显示全部日期；管理员还有「显示全部」
  - 「更新于 hh:mm」和刷新按钮
  - 「图例」按钮
  - 退出按钮
  
  周卡片在最大化时默认折叠，可以点开。小卡片、信息栏、确认框都在 `document` 里，全屏时照常能用。
- **记不记住**：不记住是否最大化。原生全屏必须由点击触发，下次打开时恢复不了，只恢复一半更让人困惑。周卡片是否折叠记在 localStorage 的视图状态里。

## 3. 任务清单

### 阶段一：速度

- [ ] 1. 加分段计时，测出 `computeBoard_` 各段耗时，结果写进 `workflow-ux/timing.md`。
      新建 `src/Perf.js`，包含：
      - `perfReset_()`、`perfMark_(label)`：module 级数组，记 `Date.now()` 差值。
      - 维护函数 `debugBoardTiming()`：第一行 `requireAdmin_()`。依次调用 `openSource_`、`openAux_`、`readConfigPeople_`、`readConfigParams_`、`loadCalendar_`、`readOpList_`、`readClosedOp_`、两次 `readOpLinks_`、`readScheduleDetails_`、`readLatestBaseline_`、`readDelayNotes_`、`readAllDelayStates_`、`buildItem_` 循环、`computeLoad_`、`readReminders_`、`buildMeetingData_`、`collectDataIssues_`，每段打一个 mark。再单独测 `readGrid_` 里 OP List 和 Closed OP 的 `getValues` 和 `getDisplayValues` 各多少毫秒，以及 `JSON.stringify(buildBoardData_(...))` 的长度。
      
      先推送到 HEAD，在 /dev 页面连跑 3 次，把每段的毫秒数记进 `timing.md`。同时记下改前的 `debugBoardSummary().closedDisplayed` 编号列表和 `debugLoad().people` 原文，第 2 项要用来对比。
      
      如果某一段明显超出预期（例如变更日志或基线读取超过 2 秒），在 timing.md 写明，并在第 2 项用同样的「只读需要的行」处理。第 2 项范围以外的改动先用 warning 问主人。
      Files: `src/Perf.js`（新）
      Verify: 静态检查通过；/dev 上 `debugBoardTiming()` 3 次都返回各段毫秒数；timing.md 有三列数字。

- [ ] 2. 同一次执行里不重复打开表格；Closed OP 改用方案 A（U1）。
      - `Guard.js`：`openSource_`、`openAux_` 加 module 级缓存。同一次执行只 `openById` 一次。
      - `Config.js`：`getConfigValues_` 加 module 级缓存，key 是辅助表格对象，同一次执行只 `getDataRange().getValues()` 一次。`writeConfigParam_` 写入后清掉这个缓存。
      - `SheetModel.js`：
        - 新增 `readClosedArchived_(source)`。先读表头，找到 `FIELD.DONE_DATE` 列，只读这一列（第 2 行到 `getLastRow()`）。找出非空行的最小和最大行号，只读这一段行的 `getValues`、`getDisplayValues`，宽度和 `readGrid_` 一样。返回结构和 `readClosedOp_` 相同（`sheet`、`grid`、`timeZone`、`rows`、`requirements`），再加 `grid.rowOffset`。`requirements` 只保留完成日期有值的行。
        - `parseRecord_` 加可选参数 `rowOffset`，`rowNumber = r + 1 + rowOffset`。
        - 没有完成日期的行时，返回空列表。
      - `BoardData.js`：
        - `computeBoard_` 改调 `readClosedArchived_`。
        - `readOpLinks_` 支持 `grid.rowOffset`，只读这一段的富文本。
      - `Archive.js`、`Numbering.js`、`Maintenance.js debugSnapshot` 仍然用整页的 `readClosedOp_`，不改。
      Files: `src/Guard.js`、`src/Config.js`、`src/SheetModel.js`、`src/BoardData.js`
      Verify:
      - 静态检查通过，推送 HEAD。
      - /dev 上 `debugBoardSummary().closedDisplayed` 的编号和第 1 项记下的完全相同（845、846、847、848、855、856、863），`debugLoad().people` 原文逐字相同。
      - `apiGetBoardData` 的 `meeting.completed` 仍是 845、848、847、846。
      - `debugBoardTiming()` 再跑 3 次，Closed OP 相关几段的毫秒数写进 timing.md「改后」列。

- [ ] 3. 服务端快照：生成、存储、过时标记、每分钟任务和 onChange 触发器（U2、U3、R24）。
      新建 `src/ConstantsUx.js` 放本次的服务端常量：
      - 缓存键前缀
      - 分块大小：90000 字符
      - 缓存有效期：21600 秒
      - 强制重建间隔：10 分钟
      - 「正在重建」保护时长：90 秒
      - 脚本属性名：`SNAP_DIRTY_AT`、`SNAP_BUILT_FROM`、`SNAP_BUILT_AT`、`SNAP_BUILD_STARTED`、`SNAP_DATE`、`SNAP_CHUNKS`
      - 触发器函数名：`snapshotTick`、`onSourceChange`，以及间隔 1 分钟
      
      新建 `src/Snapshot.js`，包含：
      - `markSnapshotDirty_()`：只写 `SNAP_DIRTY_AT = Date.now()`。
      - `snapshotIsStale_()`：只读脚本属性和一个缓存键。以下任一情况算过时：`SNAP_DIRTY_AT > SNAP_BUILT_FROM`；`SNAP_CHUNKS` 对应的第 0 块缓存不存在；`SNAP_DATE` 不等于中国时间今天；`now - SNAP_BUILT_AT` 超过 10 分钟。
      - `buildSnapshot_()`：
        1. 记下 `startedAt` 和当前的 `SNAP_DIRTY_AT`。
        2. 调 `buildBoardBase_()`（第 4 项）。
        3. `JSON.stringify` → `Utilities.gzip` → base64，按 90000 字符分块，用 `CacheService.getScriptCache().putAll` 存。
        4. 只有 `startedAt >= SNAP_BUILD_STARTED` 时，才写 `SNAP_BUILT_FROM`、`SNAP_BUILT_AT`、`SNAP_DATE`、`SNAP_CHUNKS`。这样慢的旧重建不会盖掉新的。
        5. 返回 base。
      - `readSnapshot_()`：取全部块，解压，解析，缺块返回 null。
      - `snapshotVersion_()`：返回 `SNAP_BUILT_AT`。
      - 定时入口 `snapshotTick()`：
        1. 第一行 `if (!snapshotIsStale_()) { return; }`（R24）。
        2. 然后 `requireAdmin_()`。
        3. 再看 `SNAP_BUILD_STARTED` 是否在 90 秒以内，是就直接返回。
        4. 否则写 `SNAP_BUILD_STARTED` 并 `buildSnapshot_()`。
        5. `console.log` 一行 `{rebuilt, ms}`。
      - 触发器 `onSourceChange(e)`：先确认 `e && e.source && typeof e.source.getId === 'function' && e.source.getId() === SOURCE_SPREADSHEET_ID`，不是就返回；是就 `markSnapshotDirty_()`。
      
      接入：
      - `Guard.js withScriptLock_`：`SpreadsheetApp.flush()` 之后调 `markSnapshotDirty_()`。所有加锁的写入（看板写回、归档、排序、编号、顺延、提醒、日历、基线）都会让快照过时。
      - `Triggers.js onSourceEdit`：`isRealEditEvent_` 通过后、判断页名之前，调 `markSnapshotDirty_()`。这样在 Closed OP 里改也会让快照过时。
      - `Maintenance.js installTriggers`：
        - 删除列表里加上 `snapshotTick`、`onSourceChange`；
        - 新建 `ScriptApp.newTrigger('onSourceChange').forSpreadsheet(SOURCE_SPREADSHEET_ID).onChange()`；
        - 新建 `ScriptApp.newTrigger('snapshotTick').timeBased().everyMinutes(1)`；
        - `describeTriggers_` 给 `snapshotTick` 标上配置的间隔。
      - 新维护函数 `debugSnapshotState(clear)`：第一行 `requireAdmin_()`，返回各脚本属性、块数、是否过时。`clear === true` 时先 `CacheService.getScriptCache().removeAll(各块键)`，用来制造冷启动。
      Files: `src/ConstantsUx.js`（新）、`src/Snapshot.js`（新）、`src/Guard.js`、`src/Triggers.js`、`src/Maintenance.js`
      Verify:
      - 静态检查通过，推送 HEAD。
      - /dev 上运行 `installTriggers()`，返回的触发器有 5 个：onSourceEdit、dailyJob、digestTick、onSourceChange、snapshotTick。`listTriggers().productionTriggerCount === 0`。
      - 等 2 分钟，`debugSnapshotState()` 显示有块、不过时。
      - 用 Playwright 在测试副本网页里改一个 `[TEST]` 需求的 Comment 单元格，`debugSnapshotState()` 立刻显示过时，2 分钟内恢复为不过时。
      - `get_script_activity processes` 里能看到 snapshotTick 的两类执行。

- [ ] 4. 看板数据拆成「和访问者无关的部分」和「按访问者处理」两步；读接口改为读快照；doGet 直接带数据（U4、U6、R25）。
      `BoardData.js`：
      - 新增 `buildBoardBase_()`：内容是现在 `buildBoardData_` 去掉访问者以后的全部字段。
        - `items` 只含按规则显示的 OP List 需求和 Closed OP 灰色项，不算 `canEditConfirmDue`。
        - `reminders` 原样带上。
        - 另加 `peopleFull`：配置页人员的 name、fullName、email、role、inCapacity，用于 R25；只留在服务端，返回前删掉。
        - 另加 `version`：生成时间戳。
      - 新增 `personalizeBoard_(base, visitor)`：深拷贝 `items`，按 `canActOnItem_` 算 `canEditConfirmDue`，lookup 用 `buildPersonLookup_(base.peopleFull)`。只有管理员保留 `reminders`，其他人为 null。填入 `visitor: publicVisitor_(visitor)`，删除 `peopleFull`。
      - `buildBoardData_(visitor, options)` 改为：
        - 管理员勾了「显示全部」：照旧现读（`computeBoard_` + 原逻辑）。
        - 其他情况：`personalizeBoard_(base, visitor)`，base 来自 `readSnapshot_()`，没有快照时调 `buildSnapshot_()`。
      
      `Permissions.js`：新增 `resolveVisitorFromPeople_(people)`，调 `resolveIdentity_(getActiveEmail_(), people)` 后补 `isAdmin`、`canView`，和 `resolveVisitor_` 一样。
      
      `WebApp.js`：
      - `doGet`：
        1. 先 `readSnapshot_()`。
        2. 有快照：用 `resolveVisitorFromPeople_(snapshot.peopleFull)` 识别访问者，`template.bootJson` 里加 `data: personalizeBoard_(...)` 和 `stale: snapshotIsStale_()`。
        3. 没有快照：照旧 `resolveVisitor_()`，`data: null`，冷启动由前端显示骨架再读。
      - `apiGetBoardData(options)`：
        - `options.fresh` 为 true（刷新按钮、保存后、发现快照过时）：调 `buildSnapshot_()` 现读表格，再按访问者处理返回。
        - 其他情况：读快照。
        - 访问者识别：fresh 时用 `resolveVisitor_()`；读快照时用 `resolveVisitorFromPeople_`。
      - 新 `apiBoardVersion()`：`runApi_` 外壳 + `requireViewer_`，返回 `{version, stale}`，访问者用快照人员识别。
      
      写接口（`WriteApi.js`、`ScheduleWrite.js`、`Delay.js`、`CalendarData.js`、`Reminders.js`、`Mail.js`、`Baseline.js`）一律不改，仍然现读配置、现查权限。
      Files: `src/BoardData.js`、`src/Permissions.js`、`src/WebApp.js`
      Verify:
      - 静态检查通过，推送 HEAD。
      - /dev 上 `apiGetBoardData({})` 和 `apiGetBoardData({fresh:true})` 的 `items` 编号集合相同，返回里没有 `peopleFull`。
      - 计时：带缓存的那次应当在 3 秒左右，fresh 那次 8–17 秒，都记进 timing.md。
      - 业务角色检查：`配置!D2` 临时改成「业务」，`apiGetBoardData({fresh:true})` 里 861 的 `canEditConfirmDue` 为 false，860 为 true，并且没有 `reminders`。测完改回「管理员」并 fresh 一次。

- [ ] 5. 前端改为「页面带数据先画，后台再更新」：骨架、「更新于」、每分钟版本检查、静默更新（U4、U5、U6）。
      新建 `src/js_quiet.html`，在 `index.html` 里放在 `js_main` 之前引入，包含：
      - `applyBoardData(data, opts)`：更新 `OB.data`、`OB.visitor`、`OB.itemsById`，依次重画页头、标签页、筛选条、当前视图。
        - **不调用 `refreshDrawer`**。信息栏开着时调第 8 项的 `patchDrawer`。
        - 正在拖动时（`TL.dragging`）先存起来，等松手后再应用。
      - `refreshQuietly(fresh)`：后台调 `apiGetBoardData({fresh})`，页头显示「正在更新…」，成功后 `applyBoardData`，失败只在页头提示，不弹遮罩。
      - 版本检查：每分钟一次，`document.hidden` 时跳过。调 `apiBoardVersion()`，版本号和 `OB.data.version` 不同时 `refreshQuietly(false)`；`stale` 为 true 且已经超过 1 分钟没变时，`refreshQuietly(true)`。
      - 骨架：`showSkeleton(on)`，在 `#tl-team`、`#timeline` 位置画灰色占位块，CSS 动画放 `css_main.html`。
      
      `js_main.html`：
      - `startBoard()` 有 `OB.boot.data` 时直接 `applyBoardData`；`OB.boot.stale` 时再 `refreshQuietly(true)`。没有时显示骨架并 `refreshQuietly(true)`。
      - 刷新按钮改为 `refreshQuietly(true)`，按钮在请求期间显示转圈，不挡操作。
      - 去掉 5 分钟 `setInterval`。
      - `reloadBoard(silent)` 保留函数名，改成转调 `refreshQuietly(true)`，现有调用方都不用改。
      - 页头 `hdr-updated` 显示「更新于 hh:mm」，取 `generatedAt` 的时分。
      
      `js_api.html`：`callServer` 遇到冲突时，`reloadBoard()` 改为 `refreshQuietly(true)`。`setLoading` 只留给手动排序和批量处理，这两个是写操作。
      
      `ConstantsUi.js`：
      - `AUTO_REFRESH` 改为「每分钟检查是否有更新；点「刷新」立即从表格重读」。
      - 新增 `UPDATING: '正在更新…'`。
      - `VIEW` 里 `AUTO_REFRESH_MS` 改名为 `VERSION_CHECK_MS: 60000`，并加 `STALE_REFRESH_AFTER_MS: 60000`。
      
      `js_write.html saveField` 和 `js_kanban.html` 里的 `reloadBoard(true)` 不改，它们现在会走静默更新。
      Files: `src/js_quiet.html`（新）、`src/index.html`、`src/js_main.html`、`src/js_api.html`、`src/css_main.html`、`src/ConstantsUi.js`
      Verify:
      - 静态检查通过，推送 HEAD。
      - Playwright 打开 /dev：
        - 有缓存时，从 `goto` 到 `#timeline .vis-item.vis-range` 出现的毫秒数，记 3 次。
        - 打开期间不出现 `#loading`（`hidden` 一直为 true）。
        - 页头有「更新于」。
      - 用 `debugSnapshotState(true)` 清掉缓存制造冷启动，截图骨架。
      - 控制台没有错误。

### 阶段二：拖动

- [ ] 6. 拖动松手后条块停在新位置，标「保存中」。成功提示带「撤销」，失败退回原位并提示原因，拖完不弹任何面板（U6、R26）。
      `js_schedule_edit.html onSegmentMove(vis, callback)`：
      1. 先按现有逻辑算出 `rows`，开始落在隐藏日时往后挪。保存拖动前的 `prevRows = rowsFromItem(item)` 和原 vis 条目副本。
      2. 调 `callback(vis)` 接受新位置，再把这个 vis 条目的 `className` 加 `is-saving`。
      3. 本地更新 `item.segments` 里这一段的 start、end、lane、laneLabel。
      4. 设 `TL.suppressClickUntil = Date.now() + DRAG_CLICK_SUPPRESS_MS`（500）。
      5. 调新的 `saveScheduleQuiet(item, rows)`：
         - `apiSaveSchedule` 成功后，本地更新 item 的 `hasDetails = true`、`details = rows`、`detailVersion = result.version`、`manDays`、`techOwner`、`planStart`。`segments` 按 rows 顺序重排，vis id 不变。去掉 `is-saving`。
         - 提示「已保存」，带「撤销」按钮，显示 `UNDO_TOAST_MS`（8000）。
         - 再 `refreshQuietly(true)` 更新负载和汇总。
      6. 失败：`TL.itemSet.update(原 vis 副本)`，恢复 `item.segments`。提示原因：冲突用 `OB.T.CONFLICT`，其他用 `writeFailed` 的文字。冲突时 callServer 已经发起静默刷新。
      7. 撤销：用 `prevRows` 和刚拿到的 `result.version` 走同样的乐观流程，提示「已撤销」，不再带撤销按钮。
      
      `saveScheduleRows` 是信息栏用的，第 8 项改。
      
      `js_api.html showToast(text, isError, action)`：`action = {label, onClick}` 时在提示里加一个按钮，显示时长用 `UNDO_TOAST_MS`。
      
      `js_timeline.html`：
      - `ensureTimeline` 加 `TL.timeline.on('mouseDown')`/`'mouseUp'`，维护 `TL.dragging`；`mouseUp` 时应用 js_quiet 暂存的数据。
      - `onTimelineClick` 第一行：`Date.now() < TL.suppressClickUntil` 时直接返回。
      - `itemsAlwaysDraggable: {item: true, range: true}` 保留。
      
      `js_timeline_items.html rangeContent`：每个按人泳道的段末尾加一个 `el('span', 'saving-tag', WT.SAVING)`，默认隐藏。
      
      `css_main.html`：`.vis-item.is-saving` 半透明、虚线描边，`.vis-item.is-saving .saving-tag { display: inline-block }`。
      
      常量放 `ConstantsUi.js VIEW`：`DRAG_CLICK_SUPPRESS_MS: 500`、`UNDO_TOAST_MS: 8000`。文字放 `ConstantsUiWrite.js`：`SAVING: '保存中'`、`UNDO: '撤销'`、`UNDONE: '已撤销'`、`DRAG_SAVED: '排期已保存'`。
      Files: `src/js_schedule_edit.html`、`src/js_api.html`、`src/js_timeline.html`、`src/js_timeline_items.html`、`src/css_main.html`、`src/ConstantsUi.js`、`src/ConstantsUiWrite.js`
      Verify:
      - 静态检查通过，推送 HEAD。
      - 在 /dev 上拖一个 `[TEST]` 需求（例如 860 的 Nikki 段）：
        - 用 MutationObserver 记录：松手到条块停在新位置不超过 200 毫秒；`is-saving` 出现和消失的时刻；`#drawer` 一直是 hidden。
        - 用 google-sheets MCP 读辅助表格「排期明细」，那一行的开始、结束已经改成新日期。
        - 点「撤销」后条块回到原位，表格也改回原日期。

### 阶段三：点击和信息栏

- [ ] 7. 单击弹小卡片，双击或卡片里「打开详情」才打开信息栏，Esc 关闭（U7）。
      新建 `src/js_card.html`，在 `index.html` 里放在 `js_timeline` 之后、`js_admin_calendar` 之前引入，包含：
      - `openItemCard(itemId, seg, clientX, clientY)`：在 `#view-timeline` 里放一个绝对定位的 `.item-card`，靠近点击位置，不超出视口。内容依次是：
        - `opNode(item)` + 状态标签 + Adhoc 标签
        - 完整需求名
        - Project Owner、Tech Owner
        - 确认截止、计划开始、有效 ETA
        - 点的是时间段时，再加「这一段：人员 M/d–M/d · 投入 N 天」
        - `delayPills(item)`（来自 js_admin_load，U7）
        - 风险标签
        - 「打开详情」按钮（调 `openDrawer`）和关闭按钮
      - `closeItemCard()`。
      - 全局 `keydown`：Esc 的优先级是 `#modal` 或 `#form-modal` 开着时不处理 → 关小卡片 → 关信息栏（第 8 项的 `requestCloseDrawer`）→ 退出页面内最大化（第 11 项）。
      - 点卡片外面、时间轴 `rangechange` 时关闭卡片。
      
      `js_timeline.html`：
      - `onTimelineClick` 里原来 `openDrawer(clicked.itemId)` 的地方改为 `openItemCard(...)`。坐标取 `props.event.center` 或 `srcEvent.clientX/Y`。点空白处关闭卡片。越界箭头仍然跳转。
      - `ensureTimeline` 加 `TL.timeline.on('doubleClick', ...)`：有 `itemId` 时先关小卡片，再 `openDrawer`。
      
      状态看板的卡片点击仍然直接打开信息栏，不改。看板卡片本身已经显示了摘要。
      
      样式放 `css_dialogs.html`；文字 `OPEN_DETAIL: '打开详情'`、`SEGMENT: '这一段'` 放 `ConstantsUiWrite.js`。
      Files: `src/js_card.html`（新）、`src/index.html`、`src/js_timeline.html`、`src/css_dialogs.html`、`src/ConstantsUiWrite.js`
      Verify:
      - 静态检查通过，推送 HEAD。
      - /dev 上单击条块：出现 `.item-card`，`#drawer` 仍是 hidden。
      - 双击：卡片关闭，`#drawer` 打开。
      - 卡片里点「打开详情」：信息栏打开。
      - Esc 依次关卡片、信息栏。
      - 截图并打开查看。

- [ ] 8. 信息栏改窄，整张表单只有一个保存按钮，改过的字段做标记，保存后只提示改过的字段，Esc 关闭（U6）。
      服务端，`WriteApi.js` 新增 `apiUpdateFields(number, changes, reason)`：
      - `changes = [{fieldKey, oldValue, newValue}]`。先对每个 `writableField_` 做 `requireAction_`，再进 `withScriptLock_`。
      - 锁里只读一次 `readOpList_`，`findRowByNumber_`，对每个字段做 `requireActionOnItem_`。
      - **先逐个做冲突检查**，有一个不一致就整体 `conflictError_`，什么都不写。
      - 然后按「状态最后」的顺序逐个 `parseNewValue_` → `writeFieldValue_` → 记日志。
      - 状态有改动时最后做 `applyStatusFollowUp_`。
      - 只排一次序。
      - 返回 `{number, results: [每个字段的 {field, column, value}], archived, movedToPool, sorted}`。
      
      原 `apiUpdateField` 保留不动，状态看板仍然用它。WriteApi.js 现在 224 行，加完不超过 800 行。
      
      前端 `js_dialogs.html`：
      - `drawerFields`/`fieldRow`：去掉每行的保存按钮。输入改变时与 `def.value` 比较，不同就给行加 `.dirty`，标签后显示「● 已改」。
      - 信息栏底部加固定的操作栏：「保存」「放弃改动」，没有改动时「保存」不可点。
      - 「保存」：
        1. 有状态改成 6/7 时先确认，沿用 `statusArchives` 和原来的确认文字。
        2. 排期明细有改动（js_schedule_edit 给 SE 加 `dirty` 标记，在 cellInput、personSelect、增删拆分、平均分配时设上）时，先 `apiSaveSchedule`。成功后用返回值更新本地 item 的 `planStart`、`techOwner`、`manDays`、`detailVersion`、`details`，以及对应字段的 `def.value`。
        3. 再对改过的字段调 `apiUpdateFields`，oldValue 用当时的 `def.value`。
        4. 成功后每个改过的行去掉 `.dirty`，加 `.saved` 并显示「已保存」2 秒（`SAVED_FLASH_MS: 2000`），`def.value` 更新为新值，本地 item 同步。
        5. 归档或移到 Waiting Pool 时提示原有文字并关闭信息栏。
        6. 最后 `refreshQuietly(true)`。
        7. 整个过程**不调用 `renderDrawer`**。
      - 「放弃改动」：`renderDrawer()` 重画为原值。这是用户主动要求的，不算保存后重画。
      - 排期明细区去掉自己的「保存明细」按钮，由底部「保存」统一保存。
      - `requestCloseDrawer()`：有改动时先 `confirmModal(WT.DISCARD_CONFIRM)`。关闭按钮和 Esc 都走它。
      - 新增 `patchDrawer(item)`，给第 5 项的静默更新用：只替换只读信息块（`drawerInfo`）和延期区，未改动的输入框更新为新值和新 `def.value`，改过的输入框不动。
      
      `js_admin_panels.html`：`renderDrawer` 的覆盖保持；延期区节点加 `data-section="delay"`，便于 `patchDrawer` 替换。
      
      样式 `css_dialogs.html`：
      - `.drawer` 宽 `min(420px, 96vw)`；`body.drawer-open main { margin-right: 420px }`。打开、关闭时切换这个类，然后 `TL.timeline.redraw()` 和 `fitTimelineHeight()`。
      - 排期明细表改为每行两层的卡片布局：第一层是人员、天数、拆分、删除；第二层是开始–结束、备注。在 420 像素宽里不横向滚动。
      
      文字放 `ConstantsUiWrite.js`：`CHANGED: '● 已改'`、`SAVED_FIELD: '已保存'`、`DISCARD: '放弃改动'`、`DISCARD_CONFIRM: '有未保存的改动，确定关闭吗？'`。
      Files: `src/WriteApi.js`、`src/js_dialogs.html`、`src/js_schedule_edit.html`、`src/js_admin_panels.html`、`src/css_dialogs.html`、`src/ConstantsUiWrite.js`
      Verify:
      - 静态检查通过，推送 HEAD。
      - /dev 上打开 861：
        - 同时改确认截止和计划开始，点一次保存。表格两格都改了，变更日志多两行，只有一次排序。
        - 两行显示「已保存」；用 MutationObserver 确认 `#drawer` 的子节点没有被整体替换。
      - 冲突：用 google-sheets MCP 先改 `OP List` 中 861 的确认截止，再在信息栏保存。提示「此需求已被他人修改，已刷新」，表格没写入。测完改回原值。
      - 业务角色：只有确认截止能改，保存后 860 成功、861 被拒。
      - 信息栏打开时，量 `#timeline` 的宽度，加上 420 不超过窗口宽度；截图。

### 阶段四：布局和最大化

- [ ] 9. 时间轴撑满剩余高度；周卡片可以折叠；图例收进按钮；筛选条和工具栏换行不截断。
      - `js_admin_load.html renderTeamStrip`：标题行加「周卡片 ▾/▸」开关，折叠时只留一行汇总（本周固定产能百分比）。状态记在 `VS.teamCollapsed`。`js_state.html` 的 `loadViewState`/`saveViewState` 加这个字段，只接受布尔值。
      - `js_timeline.html renderLegend`：图例内容放进工具栏的「图例」按钮弹出层（`.legend-pop`），默认收起。`js_admin_viewfix.html` 的日历例外跟着进弹出层。原来 `#tl-legend` 的位置不再占高度。
      - 工具栏里的 `SCROLL_HINT` 改成「ⓘ」图标的 title。
      - `css_main.html`：
        - `.filterbar`、`.toolbar` 已是 `flex-wrap: wrap`。给 `label` 和 `.switch` 加 `white-space: nowrap; flex: 0 0 auto`。`select` 的 `min-width` 从 120 降到 96。
        - 页头上下 padding 从 12 改为 8，`.tabs` 的上 padding 从 10 改为 6。
        - `.tl-card` 的 padding 收紧。
      - `fitTimelineHeight`：在周卡片折叠展开、信息栏开关、窗口缩放后都调用。
      Files: `src/js_admin_load.html`、`src/js_state.html`、`src/js_timeline.html`、`src/js_admin_viewfix.html`、`src/css_main.html`、`src/css_admin.html`、`src/ConstantsUi.js`
      Verify:
      - 静态检查通过，推送 HEAD。
      - Playwright 视口设 1536×825（主人的窗口）和 1280×720：
        - `#timeline` 的底边离窗口底边不超过 `TIMELINE_BOTTOM_GAP + 10` 像素。
        - 1536×825 时 `.vis-panel.vis-center` 高度大于 450（v14 是 328）。
        - 筛选条每个 `label` 的 `scrollWidth <= clientWidth`，也就是不截断。
      - 截图并打开查看。

- [ ] 10. 条块只放 OP 号和名称，过长省略；越界标记改成条块内的小箭头；条块里不再放逾期标签；背景调淡（U7）。
      `js_timeline_items.html rangeContent`：
      - 按人泳道上的段只放 Adhoc 标签（保留，D18 要求标红色「Adhoc」）、`.op`、`.nm`。Project Owner、投入天数、发布日、已归档移到小卡片和悬停提示，悬停提示原来就有。
      - 按需求视图的子行和汇总条不变，因为左侧已经有完整名称。
      - `.edge-l`/`.edge-r` 只显示「◀」「▶」，不写日期，日期放进 title。
      
      `js_timeline.html updateEdges`：
      - 右箭头定位改为贴在条块可见部分的右端内侧，用 `right: EDGE_GAP_PX` 的绝对定位，不再按面板右缘对齐。这样不同行的箭头不会堆在一列。
      - 点击箭头跳转的逻辑不变。
      
      `js_admin_load.html rangeContent` 覆盖：不再插入 `delayPills`。`barClasses` 的 `is-dev-late`、`is-confirm-late` 保留。`markerContent` 覆盖同样不再加标签。`tooltipHtml` 的延期行保留。
      
      `css_main.html`：
      - `.vis-timeline .vis-item.vis-range .vis-item-overflow { overflow: hidden !important; }`
      - `.vis-item.vis-range .vis-item-content { max-width: 100%; box-sizing: border-box; }`
      - `.vis-item.vis-range .it { display: flex; min-width: 0; overflow: hidden; }`
      - `.it .nm { overflow: hidden; text-overflow: ellipsis; }`
      - `.it .op, .pill { flex: 0 0 auto }`
      - 点状标记（`.vis-point`）不改，Q3 的旗标旁完整名称保留。
      
      `css_admin.html`：
      - `bg-load-warn`、`bg-load-over` 的底色透明度从 .15 降到 .05。
      - `css_main.html` 的 `bg-plan` 从 .055 降到 .03。
      - 泳道头 `.ld-over` 保持红色。
      
      `js_admin_viewfix.html`：`hideEndedBeforeWindow`、`pinPointLabels` 对 `.vis-range` 里的 `.it` 不再做位移，内容已经被裁剪；对点状标记保留。
      Files: `src/js_timeline_items.html`、`src/js_timeline.html`、`src/js_admin_load.html`、`src/js_admin_viewfix.html`、`src/css_main.html`、`src/css_admin.html`
      Verify:
      - 静态检查通过，推送 HEAD。
      - /dev 上 4 周、8 周、季度三种缩放：
        - 每个 `.vis-range .it` 的右边缘不超过所在 `.vis-item` 的右边缘 +1 像素。
        - 任意两个 `.edge-r` 的位置矩形不重叠。
        - 页面里 `.vis-range .pill.late` 数量为 0。
        - `is-dev-late` 的条块数和改前相同。
      - 截图并打开查看。

- [ ] 11. 最大化（方案见第 2 节）。
      新建 `src/js_maximize.html`，在 `index.html` 里放在 `js_admin_panels` 之后、`js_meeting` 之前引入，包含：
      - `toggleMaximize()`、`enterMaximize()`、`exitMaximize()`：切换 `body.tl-max`，用 `document.documentElement.requestFullscreen()` / `document.exitFullscreen()` 进出原生全屏，失败时 catch 并只记 `console.warn`。
      - `fullscreenchange` 监听：退出原生全屏时同步退出 `tl-max`。
      - 进入时把 `#filterbar` 节点移进 `#view-timeline` 顶部，退出时移回原位。强制折叠周卡片，但不写进 `VS.teamCollapsed`；退出时恢复原来的折叠状态。
      - 进入和退出后 `TL.timeline.redraw()`、`fitTimelineHeight()`。
      - 用重新赋值同名函数的方式接入：
        - `renderToolbar`：最右边加「⛶ 最大化 / 退出最大化」按钮，并把「更新于」和刷新按钮复制到工具栏（只在 `tl-max` 时显示）。
        - `switchTab`：切走时先 `exitMaximize()`。
      
      `css_main.html`：`body.tl-max` 隐藏 `.topbar`、`.tabs`、`#tl-pending`，`main` 的 padding 收到 8 像素，`.tl-card` 的 margin 为 0。
      
      文字 `MAXIMIZE: '⛶ 最大化'`、`EXIT_MAXIMIZE: '退出最大化'` 放 `ConstantsUi.js`。
      Files: `src/js_maximize.html`（新）、`src/index.html`、`src/css_main.html`、`src/ConstantsUi.js`
      Verify:
      - 静态检查通过，推送 HEAD。
      - /dev 上点最大化：`document.fullscreenElement` 不为空，`body.tl-max`，`.vis-panel.vis-center` 高度大于 650。筛选、缩放、按需求切换在最大化里都能用。
      - 按 Esc（`page.keyboard.press('Escape')`）后两者都恢复。
      - 用 `page.evaluate` 让 `requestFullscreen` 被拒绝时，只做页面内最大化，Esc 能退出。
      - 截图并打开查看。

### 收尾

- [ ] 12. 同步文档。
      - 设计文档 `2026-11-30-ops-op-board-design.md`：
        - D16 改为「新增工作双向同步：在看板上添加会写进 OP List；在 OP List 里新增的，表格触发器把服务端快照标记为过时，每分钟的定时任务重建，看板约 1–2 分钟内出现；点「刷新」立即从表格重读。看板写入仍然直接写表格（2026-12-02 主人确认，见 workflow-ux/decisions.md）」。
        - §8.5 的「每 5 分钟自动刷新」改为「每分钟检查版本号」。
        - §3.1 灰色那一行注明「只显示脚本归档（有完成日期）的行」。
        - §8.1 条块内容改为「Adhoc 标签、OP 号、需求名，过长省略；其他信息在单击小卡片里」。
      - 对照表 `verification/decision-traceability.md`：D16 行按新做法改写，证据栏写「见 ux-test 新报告」。末尾加一节「体验升级（2026-12-02）」，列 U1–U7、R24–R26。
      Files: `2026-11-30-ops-op-board-design.md`、`verification/decision-traceability.md`
      Verify: 用 `read_file` 抽查两份文件改过的段落，中文没有乱码。

- [ ] 13. 正式部署到「Ops Board 测试」并装好触发器。
      1. 全部静态检查。
      2. 推送全部改过和新建的文件。
      3. `manage_script_version create`，说明写「UX 升级：快照、乐观拖动、小卡片、窄信息栏、最大化」。
      4. `manage_deployment update`：`deployment_id = AKfycbxedk4Dl0KtwjfggtngjBr1E7lhkPPLC6-cpOYitJoMGZID91yxJtu8vuk_olkuAiKV-A`，`version_number` 填新版本号。
      5. `list_script_deployments` 确认「Ops Board 测试」指向新版本，「PD 看板 应用」的版本号和更新前相同（更新前先记下）。
      6. 在 /exec 页面用 `google.script.run` 跑 `installTriggers()` 和 `listTriggers()`，确认 5 个触发器都在、`productionTriggerCount = 0`。
      7. 把新版本号写进测试报告和 `workflow-ux/timing.md` 末尾。
      Files: 无新代码
      Verify: `/exec` 打开后 console 没有错误；页头有「更新于」；时间轴正常显示。

## 4. 实现者和走查要做的验证（写进新报告）

新报告：`d:\code\kiroWP\docs\active\ops-op-board\ux-test\2026-12-0X-ux-retest.md`（X 为走查当天）。截图放 `ux-test\retest-screenshots\`，每张都用 `read_file` 打开看过，后面写一句看到了什么。

### 4.1 计时（和 ux-review 第 1 节对比）

用编排会话同样的方法：在 /exec 的看板 frame 里用 `google.script.run` 计时，用 MutationObserver 记录提示、信息栏、时间轴的变化，用 `page.mouse` 模拟拖动。每项至少测 3 次，记最小值、中位数和最大值。

| 项目 | 怎么测 | 目标 |
|---|---|---|
| 首次打开（有缓存） | `page.goto(/exec)` 到第一个 `.vis-item.vis-range` 出现 | ≤ 3 秒 |
| 首次打开（冷启动） | 先 `debugSnapshotState(true)`，再打开；记骨架出现时间和时间轴出现时间 | 骨架 ≤ 3 秒，时间轴出现时间如实记录 |
| 重新读数据 | 点「刷新」到「更新于」时间变化；以及 `apiGetBoardData({})`、`({fresh:true})` 的耗时 | 刷新期间页面可操作 |
| 拖动后停在新位置 | mouseup 到条块 `left` 稳定在新位置 | ≤ 2 秒（预期 < 0.2 秒） |
| 保存后表格实际写入 | mouseup 到 `is-saving` 消失（apiSaveSchedule 返回），再用 MCP 读排期明细核对 | 如实记录 |
| 汇总更新 | mouseup 到负载方块数字更新 | 约 10–15 秒 |
| 筛选 | 切 Tech Owner 筛选到重画完成 | 和 v14 的 0.06 秒相当 |
| 进入 / 退出最大化 | 点按钮到 `vis-center` 高度稳定；Esc 到恢复 | 如实记录 |

没达到目标（打开 ≤ 3 秒、保存后 ≤ 2 秒看到结果）的，要写清原因和差距，例如 Apps Script 每次调用固定 2–4 秒的开销。

### 4.2 拖动必测

1. 不先选中直接拖：鼠标按下后立即移动。
2. 换泳道：拖到另一个人的泳道，表格里 Tech Owner 和排期明细同步改。
3. 保存失败退回原位：开第二个标签页，先拖同一个 `[TEST]` 需求，再在第一个标签页拖。第一个标签页提示冲突，条块退回原位。
4. 撤销：拖完点「撤销」，条块和表格都回到原值。
5. 拖完不弹任何面板：`#drawer` 和 `.item-card` 都不出现。

测完把用到的 `[TEST]` 数据恢复原值，读表格确认。

### 4.3 配额核对（主人要求）

用 `get_script_activity processes` 取至少 30 分钟的执行记录，统计以下内容，按 decisions 6.4 推算全天并附原始记录摘录：
- `snapshotTick` 的总次数；
- 「直接返回」和「重建」各多少次（看执行时长，或日志里的 `{rebuilt}`）；
- 每类的平均耗时。

### 4.4 ux-review 第 5 节逐项走查

更新每一项的状态（实测 / 已验证 / 未达标）。回归项（WR-01–06、KB-01–02、RK-01、MT-01–02、AD-01–05）至少各操作一次。三种角色的检查方法：把 `配置!D2` 临时改成「技术」「业务」，测完改回「管理员」并刷新确认。冲突检测、变更日志、工作日历、延期顺延（`runDailyJobNow` 后 `debugDelay`）、负载（`debugLoad` 和改前对比）、汇总邮件（`runDigestNow(true)` 后用 Gmail 查收件箱，只发给 william.he@yamibuy.com）都要有证据。

必须有的截图：
- 默认视图
- 最大化
- 单击小卡片
- 信息栏（含改过字段的标记和「已保存」）
- 8 周和季度视图
- 骨架加载
- 业务角色视图
- 拖动中的「保存中」
- 撤销提示
- 筛选条在 1280 宽时不截断

### 4.5 已知限制（如实写进报告）

- Apps Script 每次服务端调用固定 2–4 秒，所以保存后表格实际写入仍要几秒，只是界面不再等它。
- 在表格里直接改的内容，看板上 1–2 分钟后才看到；辅助表格（配置、日历、排期明细）的直接改动最长 10 分钟。
- 配置页改角色后，界面最长 10 分钟才反映（R25），写入权限不受影响。
- 第一次拖动按默认推算的需求，会转成排期明细，撤销后明细保留（R26）。

## Digest

下面每一条都是本步骤实际读到或测到的。

### 环境和实测
- v14 实测（decisions 第 1 节）：`apiListReminders` 1955 毫秒，`ping` 2131–3583，`debugSnapshot` 4650–9472，`debugBoardSummary` 9523–11140，`apiGetBoardData` 7763–12476（返回 70185 字符）。数据：OP List 112 条需求，显示 29 条；Closed OP 灰色项 7 条，都在第 477–483 行，都有完成日期；负载 7 人 16 周；36 个条目，8 条泳道。`OB.data` 各部分大小：items 37989、load 17342、meeting 4649、dataIssues 3140、risks 2457。
- 视口 innerHeight 825，`#timeline` 顶部 310 像素，`vis-center` 高 328 像素。
- 两层 iframe 都 `allow="fullscreen *"`，`document.fullscreenEnabled === true`。
- 拖动探测：`itemsAlwaysDraggable` = `{"item":true,"range":true}`，不选中直接拖能触发 `onMove`；拖完 `#drawer` 被打开。
- Playwright 标签页里有 /exec、/exec?v=17、/dev（`AKfycbz0ABw15EiZHI3QrFkZmigN3HjQnRT6q1jjiGzsMttP/dev`）、测试副本表格。本步骤新开的探测标签页已关闭。
- 没有单元测试框架，工作区规则也不许建测试目录。验证靠静态检查、维护函数返回值、表格读数、执行记录和截图。

### 服务端文件（行数）
- `WebApp.js`（158）：`doGet(e)` 先 `resolveVisitor_()`，然后 `template.bootJson = buildBootJson_(visitor)`。`buildBootJson_` 返回 `{visitor, title, subtitle, ui}` 并把 `<` 转义。`apiGetBoardData(options)` 是 `runApi_` + `requireViewer_` + `buildBoardData_(visitor, {showAll})`。`runApi_(name, work)` 把结果包成 `{ok, data}`。
- `BoardData.js`（451）：
  - `computeBoard_()` 依次 `openSource_`、`openAux_`、`readConfigPeople_`、`readConfigParams_`、`loadCalendar_`、`readOpList_`、`readClosedOp_`、ctx（`readScheduleDetails_`、`readLatestBaseline_`、`readDelayNotes_`、`readAllDelayStates_`）、两次 `readOpLinks_`、`buildItem_`、`annotateDelays_`、`computeLoad_(opItems.concat(closedAllItems))`、`readReminders_`。
  - `buildBoardData_(visitor, options)` 第 63–102 行：算 `canEditConfirmDue`，只有管理员有 `reminders`，算 `dataIssues`、`meeting`。
  - `readOpLinks_(model)` 第 178–197 行，从第 1 行整列读 `getRichTextValues`。
  - `matchClosedRules_` 用 `CLOSED_RECENT_PAST_WEEKS = 1`（Constants.js:445）。
- `SheetModel.js`（476）：
  - `readGrid_(sheet, requiredFields)` 读 `getValues` 和 `getDisplayValues`，宽度到最后一个已识别列。
  - `parseRecord_(grid, r, timeZone)` 里 `rowNumber: r + 1`。
  - `readClosedOp_(source)` 第 181–203 行，被 Archive.js:26、Numbering.js:30、Maintenance.js:67、BoardData.js:24 调用。
  - `FIELD.DONE_DATE` 的表头别名是「完成日期」（Constants.js:212）。
- `Baseline.js listCompletedSince_` 用 `board.closed.requirements` 和完成日期。`Load.js loadEligible_` 对 closed 只算 `doneDate && DONE`。`Mail.js:153` 和 `Triggers.js:182` 用 `computeBoard_()`，保持现读。
- `Guard.js`（113）：`openSource_`、`openAux_` 每次 `openById`；`requireAdmin_` 邮箱为空就放行，否则 `resolveIdentity_` 读配置页；`withScriptLock_` 在 `flush()` 后释放锁。
- `Config.js`（266）：`getConfigValues_(aux)` 每次 `getDataRange().getValues()`，`readConfigPeople_` 和 `readConfigParams_` 各调一次；`resolveIdentity_(email, people)` 可以传入人员表。
- `Permissions.js`（139）：`resolveVisitor_()` = `resolveIdentity_(getActiveEmail_())` + `isAdmin`、`canView`。`canActOnItem_`、`publicVisitor_`。
- `Triggers.js`（187）：`onSourceEdit(e)` 先 `isRealEditEvent_`，再判断是不是 OP List 页。`dailyJob()` 第一行 `requireAdmin_()`。
- `Maintenance.js`（294）：`installTriggers()` 第 233–252 行，handlers 数组 + 三个 `newTrigger`；`describeTriggers_`；`listTriggers`。常量 `TRIGGER_HANDLERS`（Constants.js:363）、`TRIGGER_HANDLER_DIGEST`、`DIGEST_EVERY_HOURS`（ConstantsP4.js:209–212）。
- `WriteApi.js`（224）：`apiUpdateField` → `updateFieldLocked_`（读模型 → `findRowByNumber_` → `requireActionOnItem_` → `currentFieldValue_` 和 `normalizeOldValue_` 比较 → `parseNewValue_` → `writeFieldValue_` → 日志 → `applyStatusFollowUp_` → `sortDevelopment_`）。
- `WriteSupport.js`（350）：`writableField_`、`currentFieldValue_`（发布日期取有效 ETA）、`conflictError_`。
- `ScheduleWrite.js`（270）：`apiSaveSchedule(number, rows, version)` 返回 `{number, count, manDays, techOwner, planStart, version, warning}`；版本不符时抛冲突，并带 `latest`。
- `appsscript.json`：scopes 是 spreadsheets、script.scriptapp、script.send_mail、userinfo.email；`webapp.executeAs: USER_DEPLOYING`。

### 前端文件（行数）
- `index.html`（108）：片段引入顺序是 js_api、js_state、js_write、js_schedule_edit、js_dialogs、js_add_form、js_timeline_items、js_timeline、js_kanban、js_risk、js_admin_calendar、js_admin_viewfix、js_admin_load、js_admin_panels、js_meeting、js_main。后面的文件用「保存 base 再重新赋值同名函数」的方式覆盖前面的。
- `js_main.html`（143）：`reloadBoard(silent)` 读完调 `refreshDrawer()`；`startBoard()` 里 `setInterval(…, AUTO_REFRESH_MS)`。
- `js_api.html`（161）：`callServer` 遇到冲突时 `showToast(CONFLICT)` + `reloadBoard()`；`showToast(text, isError)`；`setLoading`。
- `js_timeline.html`（512）：`ensureTimeline` 绑 rangechanged、changed、itemover、itemout、click；`timelineOptions` 带 `itemsAlwaysDraggable`、`onMove: onSegmentMove`；`timelineMaxHeight` 和 `fitTimelineHeight`；`onTimelineClick` 第 370–391 行点条块就 `openDrawer`；`updateEdges` 第 302–331 行；`renderToolbar` 第 397–432 行；`renderLegend` 第 476–490 行。
- `js_timeline_items.html`（392）：`rangeContent` 第 311–331 行（按人的段放 op、nm、sub）；`segmentVisItem`；`markerContent`。
- `js_schedule_edit.html`（303）：`onSegmentMove(vis, callback)` 第 273–301 行先 `callback(null)`；`saveScheduleRows` 成功后 `reloadBoard(true)`；`rowsFromItem`；`scheduleButtons` 里有「保存明细」。
- `js_dialogs.html`（235）：`openDrawer`、`closeDrawer`、`refreshDrawer`、`renderDrawer`、`drawerFields`、`fieldRow`（每行一个保存按钮）、`submitField` → `saveField`。
- `js_write.html`（130）：`saveField` 调 `apiUpdateField`，成功后 `reloadBoard(true)`；`writeFailed`。
- `js_admin_load.html`（366）：覆盖 `laneLabel`、`onRangeChanged`、`barClasses`、`rangeContent`（插入 `delayPills`）、`markerContent`、`tooltipHtml`、`riskCard`；`renderTeamStrip`；`loadBackgroundItems`（bg-load-warn/over）。
- `js_admin_viewfix.html`（81）：`pinPointLabels`、`hideEndedBeforeWindow`、`renderLegend` 加日历例外，并隐藏 `.bg-label`。
- `js_admin_panels.html`（350）：覆盖 `renderDrawer`，在「排期明细」前插入延期区。
- `js_kanban.html`：卡片 click 调 `openDrawer`；`onCardDropped` 调 `saveField` 或 `reloadBoard(true)`。
- `css_dialogs.html`：`.drawer` 宽 `min(660px, 96vw)`。`css_admin.html`：bg-load 透明度 .15。`css_main.html`（229）：`.vis-item-overflow { overflow: visible !important }`；bg-plan 透明度 .055。
- `ConstantsUi.js` 的 VIEW：`AUTO_REFRESH_MS: 300000`、`TOAST_MS: 4000`、`STORAGE_KEY: 'opsBoard.view.v1'`、`TIMELINE_BOTTOM_GAP: 24`、`TIMELINE_MIN_HEIGHT: 420`；文字 `AUTO_REFRESH: '每 5 分钟自动刷新'`、`LOADING: '正在读取表格…'`。
