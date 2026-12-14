# FEAT-003 验收记录：只读看板（时间轴、状态看板、风险清单、例会）

- 作者：William.He（执行：Kiro，workflow wf_6b87dab7b80d874f 接手步骤）
- 时间：2026-12-01 10:45–11:30（中国时间）
- 环境：测试副本 1Twq8bEj46pY0LqWy3HmPQ868D1vgE9GoLUFlN8TUlM4；辅助表格 1j2wSJ-TrIAzYgP4TG2TPue6zvESc2e0wpDuf1yOIPaU；Apps Script 1T__5Fh_…8IWFd_SC
- 部署：「Ops Board 测试」AKfycbxedk4…kuAiKV-A 从版本 3 更新到**版本 6**；主人原部署「PD 看板 应用」没有动。正式表没有读写。
- 截图目录：`verification/FEAT-003/`，下面列出的每张都用 read_file 打开看过。

## 本步骤改的代码（已同步推送，src/ 与线上一致）

| 文件 | 改动 | 原因 |
|---|---|---|
| js_timeline.html | `timelineMaxHeight` 扣掉上下两条时间轴的高度，新增 `fitTimelineHeight`，每次重画后校正 | 原来 maxHeight 只算内容区，整块时间轴比窗口高约 80px，底部「今天 12/1」标签被页面下沿截掉 |
| js_timeline.html | `zoomTo`：今天在窗口里时从本周周二起算 | 原来从窗口起点（上一周）起算，点「2 周」显示 11/17–11/28，看不到今天 |
| js_timeline.html | `positionWeekBand` 按上方时间轴宽度裁剪 | 本周滚出视野后，粉色底色画到左侧标签列表头上 |
| js_timeline.html | `onRangeChanged` 第一次触发时补一次 `redraw()` | /exec 上复现：数据回来时 vis 的第一次 changed 早于 rangechanged，之后不再重画，时间轴一直 `visibility:hidden`，页面中间一片空白 |
| js_timeline_items.html | 发布日旗标画在发布日结束处（次日 0 点），加类 `mk-after-bar` | 原来画在当天中午，压在条块文字上（OP-40984「William · 4.开发中」被旗标遮住） |
| css_main.html | 今天虚线 `z-index` 1 → 0；条块样式前加 `.vis-timeline` | 虚线不再盖住条块文字；vis 自带 `.vis-item.vis-range` 把 1/2 状态的虚线改回了实线 |

`ConstantsUi.js` 内容与改动前相同（中途加的常量已移回 js_timeline.html 顶部的 `HEIGHT_TOLERANCE_PX`），没有再推送。

## 验收标准逐条

### 1. debugBoardSummary 与手工核对一致，周期 12/1–12/26 —— 通过
- 在 /dev 里用 google.script.run 调 `debugBoardSummary`：`cycle = {start: 2026-12-01, end: 2026-12-26, weeks: 4}`，`today = 2026-12-01`，`opRequirementCount = 101`，显示 14 条 + Closed OP 近期 2 条（855、856）。
- 用 google_workspace read_sheet_values 读测试副本 `OP List!A1:Q110`，逐条核对：
  - 规则 3（4.开发中 / 5.测试中）：688、801、687、843、844、841、657、840 = OP List 里全部 8 条 4.开发中，没有 5.测试中。
  - 规则 2（日期和周期重叠）：688（ETA 12/1）、801（→12/9）、687（→12/10）、843（12/1）、841（12/3）、496（12/17）、657（12/3）、127 / 40 / 503 / 368 / 593（O 列 12/15）。844 的 ETA 11/28 不重叠，正确地没进规则 2；396、121、692、693、802 的 ETA 12/31 在周期外，不显示。
  - 规则 4：只有 496（确认截止 12/5）。有确认截止的 1/2 状态行没有逾期的。
  - 规则 1（Adhoc）：Adhoc 区为空，命中为空。规则 5：之前没有基线，命中为空。
  - 9.Hold 排除：499、854、857、677、620、609、478、252、414、421。
- 风险项与表格一致：开发逾期 844（ETA 11/28，逾期 1 个工作日）；没有 ETA 840；没有负责人 127、40、503、593；缺人天或缺计划开始 13 条（见第 7 条）。

### 2. /dev 和 /exec 能打开，console 无报错，页头有中国时间说明和访问者 —— 通过
- `F3-dev-01.png`、`F3-exec-01.png`：页头「中国时间，周二至周六对应美国周一至周五」「今天 12/1（二）」「周期 12/1–12/26」「William He 管理员」。
- Playwright 监听 console 和 pageerror：/dev、/exec（版本 6）重新加载各一次，error 为 0。唯一的 warning 是 Google 外层 iframe 的 sandbox 提示，不是看板代码。中途一次 /exec 加载有一条「502」资源错误，是 Google 侧请求，重载后没有再出现。
- 注意：manage_deployment 更新后约 1 分钟内，/exec 仍返回旧版本代码，要等一会儿或加查询参数重新打开。

### 3. 两种分组、滚动、缩放、跳转、越界标记、隐藏周日周一 —— 通过
- 按人：`F3-timeline-by-person-01.png`；按需求：`F3-timeline-by-req-01.png`（左侧 OP 号 + 状态、完整需求名、Project Owner · Tech Owner，下挂每人子行）。
- 缩放（窗口读 `TL.timeline.getWindow()`）：2 周 12/1–12/12（`F3-zoom-2w-01.png`）；4 周 11/17–12/12；8 周 12/1–1/23（`F3-zoom-8w-01.png`）；季度 12/1–2/27（`F3-zoom-quarter-01.png`，按月刻度）。
- Shift + 滚轮：12/1–12/12 → 12/29–1/16（`F3-scroll-01.png`）。Ctrl + 滚轮：11/17–12/12 → 11/18–12/10。今天 → 11/24–12/12，下一周 → 12/1–12/19，两次上一周 → 11/17–12/5。
- 越界标记：滚到 12/8 起时左边缘「◀ 11/25 起」「◀ 12/8 起」（`F3-scroll-edge-01.png`）；右边缘「12/9 ▶」「12/17 ▶」。点 OP-40785 的「◀ 11/26 起」，窗口从 12/1–12/12 跳到 11/24–12/5（11/26–12/3 前后各 2 天，`F3-edge-jump-01.png`）。
- 默认横轴只有周二到周六；勾「显示全部日期」后出现「日 29、一 30、日 6」，取消后恢复（`F3-show-all-dates-01.png`）。
- 筛选 Tech Owner = Luke Yang 后只剩 OP-40979、OP-40984，标签计数变为 2（`F3-filter-01.png`）。

### 4. 今天红色虚线、标签在底部不遮挡、当前周表头高亮、需求名完整、三项同时可见 —— 通过（修复后）
- 红色虚线穿过全部泳道，「今天 12/1」红色标签在底部时间轴下方，完整可见（修复前被页面下沿截掉）。
- 12/1–12/5 表头粉色底、日期红色加粗；滚出视野后底色不再画到标签列。
- 按需求视图左侧需求名换行完整显示（如「Central 订单统计页列表接口慢 SQL 优化（Batch 详情 / 拣货单状态）」）；每行写「Project Owner … · Tech Owner …」。按人视图条块写 OP 号、完整需求名、Project Owner、投入天数、发布日期。
- 旗标改到条块右端外侧后，条块文字不再被遮。

### 5. 1/2 虚线、3/4/5 实线、6/7/8 灰色；Adhoc 红色标签排最前 —— 通过（含一处修复）
- 计算样式统计：bar-solid 5 个为 solid，bar-grey 1 个（496 8.已合并，灰底）为 solid，bar-dashed 为 dashed。修复前 bar-dashed 计算出来是 solid。
- 测试副本当前没有 1/2 状态的时间段，Adhoc 区也为空。为了看效果，只在页面内存里把 OP-37122 临时改成 2.待确认、把 OP-41110 标成 Adhoc 后截图（`F3-style-sim-01.png`、放大图 `F3-style-sim-02-zoom.png`）：37122 橙色虚线框；41110 带红色「Adhoc」标签，排在 Perry 泳道第一行。截完重新加载，表格没有改。
- 6.已完成 / 7.已取消：Closed OP 的 855、856 显示为灰色完成点「完成 12/1 · 已归档」。

### 6. James、Aiden、William 只在有排期时显示泳道 —— 通过
- 泳道（清除筛选后）：Chris Li、Jun Qu、Luke Yang、Nikki Ma、Perry Wang（「开发」，计入产能，Chris Li 0 项也显示）、James Wu（「临时投入」，688 发布 12/1、368 发布 12/15）、未分配。Aiden、William 周期内没有排期，不显示（`F3-timeline-by-person-01.png`）。

### 7. 状态看板、风险清单、例会视图 —— 通过；列数说明见下
- 状态看板（`F3-kanban-01.png`）：1.需求中、2.待确认、3.待开发、4.开发中、5.测试中、6.已完成、7.已取消、8.已合并、9.Hold，**共 9 列**，计数 0 / 5 / 0 / 8 / 0 / 1 / 1 / 1 / 0。验收文字写「1–9 共 8 列」，与设计 §8.2「每个状态一列」和 plan.md 任务 12「每个状态一列（1–9，含 7.已取消）」不一致，按设计和 plan 实现为 9 列，验收文字的「8 列」应是笔误，请主人确认。
- 风险清单（`F3-risk-01.png`、`F3-risk-02-bottom.png`）：确认逾期 0、开发逾期 1、没有 ETA 1、没有负责人 4、新需求未排优先级 0、排期明细超出发布日期 0、缺人天或缺计划开始 13、本周负载超过 100% 0（FEAT-005 接数据）、数据问题 22。
  - 「缺人天或缺计划开始」每条写缺哪项和负载：如 688「缺人天、缺计划开始 · 负载未计入」，801「缺计划开始 · 负载按推算计入」。
  - 数据问题：无 OP 号 15 条（690、696、694、693、692、798 填的不是 OP 号；853、858、854、857、684、834、851、852、859 为空）、OP 号重复 802 / 564（OP-31504）、同名默认 845 / 670 / 840（Chris → Chris Li）、无法识别的日期 851、Priority 不是数字 620 / 609。
- 例会（`F3-meeting-01.png`）：「上次基线 12/1（二）· 101 条需求」，三块「自上次基线以来完成了什么 / 哪些日期改了 / 新增了哪些需求」（今天刚存基线，都是 0），「未来 4 周（按人）」W1 12/1–12/5 到 W4 12/22–12/26，本周列红色高亮，每人每周列出需求和天数。

### 8. 保存基线后例会基线页行数 = OP List 需求数 —— 通过
- 在 /dev 例会页点「保存基线」，确认框（`baseline-confirm.png`）点「确定」。点完 6 秒后页面上还写着「还没有例会基线」（js_meeting.html 成功后会弹 toast，但截图时没看到；保存要读整张表，可能 6 秒还没返回），随后在同一页面用 google.script.run 直接调 `apiSaveBaseline()`，返回 `{ok:true, data:{date:"2026-12-01", count:101, replaced:101, previousDate:"2026-12-01"}}`。
- read_sheet_values 读辅助表格「例会基线」：第 2 行起是 2026-12-01 的数据，最后一行是第 102 行（859），共 101 行 = debugBoardSummary 的 opRequirementCount 101（不含只有编号的 357、393）。`previousDate` 为 12/1，说明界面那次点击其实也写成功了，第二次调用覆盖了同一天的基线。
- 初始基线日期：**2026-12-01**。

### 9. 截图都已查看并写进对照表 —— 通过
任务清单要求的 12 张：F3-timeline-by-person-01、F3-timeline-by-req-01、F3-zoom-2w-01、F3-zoom-8w-01、F3-zoom-quarter-01、F3-scroll-01、F3-scroll-edge-01、F3-show-all-dates-01、F3-filter-01、F3-kanban-01、F3-risk-01、F3-meeting-01。另有 F3-dev-01、F3-exec-01、F3-edge-jump-01、F3-risk-02-bottom、F3-style-sim-01/02、baseline-confirm。全部放在 `verification/FEAT-003/`（没有放 screenshots/，按本次任务说明）。对照表 D1、D10、D11、D13、D15、D16、D17、D18、D22、B15、P7、P8 已写入证据。

### 10. 静态检查、行数 —— 通过
- `node --check` 全部 .js：没有 FAIL；每个 .html 的 `<script>` 抽出后 `node --check`：没有 FAIL。
- 最长文件 Constants.js 548 行、js_timeline.html 430 行、SheetModel.js 414 行，都不超过 800。本步骤改动的函数都在 30 行以内。

## api 和数据结构要点（供 FEAT-004/005）
- `apiGetBoardData(opts)` → `{ok, data:{visitor, today, cycle:{start,end,weeks}, showAll, generatedAt, items[], lanes[], risks, dataIssues, meeting, counts:{requirements, displayed, closedDisplayed}}}`（BoardData.js 第 61–77 行）。lanes 元素：`key`（`lane:person:<email>` / `lane:unassigned` / raw）、`label`、`kind`、`inCapacity`、`role`。items 元素：`id、number、opNumbers、name、owner、techOwner、status、statusKind、barStyle(dashed/solid/grey)、isAdhoc、segments[]、confirmDue、planStart、effectiveEta、manDays、loadMode(estimated/none)、missing[]、risks[]、rules[]、closed`。
- `apiSaveBaseline()` 只有管理员；返回 `{date, count, replaced, previousDate}`，同一天再存会覆盖。
- `debugBoardSummary()` 返回 displayed / closedDisplayed / ruleHits / risks / holdExcluded / cycle / opRequirementCount。

## 遗留和需要主人知道的
1. 验收项 7 的「8 列」与设计不符，当前是 9 列（见第 7 条）。
2. 界面点「保存基线」后 6 秒内没有看到成功提示和页面刷新，数据其实写入了；保存期间没有加载遮罩，管理员可能以为没点上。是否加遮罩留给审查决定。
3. 「未分配」泳道在 2 周 / 4 周视图里，可视范围外的旗标仍占着行高，泳道下方有一段空白；不影响信息，暂未处理。
4. 测试副本没有 1/2 状态的时间段和 Adhoc 需求，虚线和 Adhoc 是在页面内存里模拟的；FEAT-004 在测试副本加测试行后可以再截一次实际数据的图。
