# Round 5 测试报告：发版前全量回归

- 日期：2026-12-16
- 环境：测试部署 `AKfycbx...` @39 + 测试副本 `1Twq8bEj...` + 辅助表 `1j2wSJ-...`
- 方式：只读走查（Playwright + 表格只读 API），未写业务数据、未发邮件、未访问正式表
- 结论：**功能通过，无阻塞项**；发现 2 条体验小问题 + 1 条跨轮残留数据需主人确认（见第 4 节）

## 1. A 组：发布物检查

| 编号 | 检查项 | 结果 | 证据 / 说明 |
|---|---|---|---|
| A1 | 线上 v39 与本地 `src/` 逐字比对 | 通过 | `clasp clone` 到临时目录逐文件 Hash：77/77 文件全部一致，0 差异 |
| A2 | 部署版本 | 通过 | 测试部署 @39；「PD 看板 应用」@1 未动；没有新建部署 |
| A3 | 数据源指向测试副本、无密钥 | 通过 | `Constants.js`：`SOURCE=1Twq8bEj...`、`AUX=1j2wSJ-...`；`PRODUCTION` 仅用于 `Guard.assertNotProduction_` 拦截；扫描无 token/secret/private key |
| A4 | 触发器只指向测试副本 | 通过（间接） | Execution API 调只读 `listTriggers` 返回 403，现场列举未做；交接记录为 5 个触发器均指向测试副本；`Maintenance.js:236` 创建前有 `assertNotProduction_`，`Guard.js:124` 的编辑事件只认测试副本 |

## 2. B 组：1440 宽页面视图

| 编号 | 检查项 | 结果 | 截图 / 备注 |
|---|---|---|---|
| B1 | 页头：官方 logo、YAMI 亚米、副标题、测试徽章、今天/周期、用户、更新于、刷新 | 通过 | `b01-overview.png`、`b02-after-clear.png`：logo + YAMI 亚米、副标题「Ops × Tech 看板」、琥珀「测试」徽章、今天 12/16（三）、周期 12/15–1/9、William He 管理员、更新于 / 刷新齐全 |
| B2 | 时间轴工具条：按人/按需求、2/4/8 周/季度、上一周/今天/下一周、日期表头、今天红线、图例开合、周卡片 | 通过 | `b04-8w.png`（8 周隔天数字）、`b05-quarter.png`（季度月份）、`b21-2w.png`（2 周逐日）、`b06-next-week.png`、`b07-by-person.png`（按人 5 行+每人周负载）、`b20-legend.png`（图例开合）、周卡片折叠/展开高度 65→34→65；今天红色竖线在 12/16 |
| B3 | 条块渲染、计划窗口、本周列、点条块弹小卡、最大化/退出 | 通过 | `b02`、`b08-bar-popover.png`（OP-38307 只读小卡）、`b09-maximize.png`（最大化隐藏页头，按钮变「退出最大化」） |
| B4 | 筛选下拉、清除筛选、空状态 | 通过（体验备注见 §4） | `b10-filter-claire.png`（Claire → 时间轴 2）、`b11-empty.png` + `b11b-empty-scrolled.png`（Claire + 3PL → 0 条，文案「没有符合筛选条件的需求」+ 图标，但位于图表下方需滚动才见）；当前设计没有关键字搜索框，仅有 4 个下拉 + 只看 Adhoc |
| B5 | 日期表头菜单：标题、关闭按钮、Esc、点外 | 部分通过（见 §4） | `b12-date-menu.png`：12/16（三）菜单含「关闭」按钮、标记选项、打开日历；Esc 关闭；点筛选条空白关闭；点图表区域空白未关闭 |
| B6 | 状态看板列与卡片、点卡片开抽屉、关闭 | 通过 | `b13-kanban.png`（9 列：1.需求中 0 / 2.待确认 1 / 3.待开发 2 / 4.开发中 6 / 5.测试中 1 / 6.已完成 1 / 7.已取消 0 / 8.已合并 0 / 9.Hold 0）、`b14-drawer.png`（P65 抽屉只读查看后关闭，未保存） |
| B7 | 风险清单渲染、说明文案 | 通过 | `b15-risk.png`：确认逾期 0、开发逾期 7、无 ETA 0、没负责人 0、新需求未排优先级 2 等分组和文案正常 |
| B8 | 例会头部、分块、下周计划 | 通过 | `b16-meeting.png`：无基线提示、三个对比卡片空态、未来 4 周按人表正常（未点击保存基线） |
| B9 | 设置弹窗各页签、底部一行、新增需求打开取消、铃铛开合 | 通过 | `b17-settings-1.png`~`4.png`（汇总邮件 / 显示范围 / 人员与权限 / 数据源；底部「关闭｜保存」同一行，数据源页仅「关闭」；设置读取约 2–3 秒后显示「设置读取于 12:34」）、`b18-add-modal.png`（新增需求打开后点「取消」关闭，未保存）、`b19-bell.png`（铃铛面板「提醒（0）/关闭」可开合） |

## 3. C 组：响应式与体验

| 编号 | 检查项 | 结果 | 证据 / 说明 |
|---|---|---|---|
| C1 | 1024×768 响应式 | 通过 | `c01-1024-timeline.png`：页头折两行（高 116px），7 个按钮同一行；工具栏/筛选条换行不溢出；`scrollWidth=1009=clientWidth`；`c02-1024-settings.png`（设置弹窗贴边、按钮可用）；`c03-1024-kanban.png`（看板列横向滚动） |
| C2 | 控制台 0 error | 通过 | 全程 190 条消息：Errors 0，仅 1 条 Apps Script iframe sandbox warning |
| C3 | 2–4 秒延迟 | 不适用 | 已知行为，不算缺陷 |

## 4. D 组：数据不变量

| 编号 | 检查项 | 回归前 | 回归后 | 结果 |
|---|---|---|---|---|
| D1 | OP List（A1:A400） | rowsLen 99、非空 97、最后 855 | rowsLen 99、非空 97、最后 855 | 一致 |
| D1 | Closed OP（A1:A600） | rowsLen 484（数据 483 行） | rowsLen 484 | 一致 |
| D1 | Closed OP 两个透视表 Grand Total | PM 441 / Function 441 | PM 441 / Function 441 | 一致 |
| D1 | 配置（A1:C40） | 26 行（表头 + 25 人） | 26 行 | 一致 |
| D1 | 排期明细（A1:F30） | 4 行（表头 + 843 / 801 / 687） | 4 行 | 一致 |
| D2 | 变更日志 | 最后一条 2026-12-15 12:35:35（687） | 最后一条仍为 2026-12-15 12:35:35（687） | 本轮 0 写入；未新增 [TEST] 行、未发邮件、未动例会基线 |

## 5. 截图清单（均在 `rounds/round-5/screens/`，已逐张打开查看）

- `b01-overview.png` 首次打开（仍带旧筛选 Claire）
- `b02-after-clear.png` 清除筛选后全量
- `b03-fullpage.png` 整页
- `b04-8w.png` / `b05-quarter.png` / `b21-2w.png` 缩放
- `b06-next-week.png` / `b07-by-person.png` 周期与按人
- `b08-bar-popover.png` 条块小卡
- `b09-maximize.png` 最大化
- `b10-filter-claire.png` / `b11-empty.png` / `b11b-empty-scrolled.png` 筛选与空状态
- `b12-date-menu.png` 日期表头菜单
- `b13-kanban.png` / `b14-drawer.png` 状态看板与抽屉
- `b15-risk.png` 风险清单
- `b16-meeting.png` 例会
- `b17-settings-1.png`~`b17-settings-4.png` 设置四页签
- `b18-add-modal.png` 新增需求弹窗
- `b19-bell.png` 铃铛面板
- `b20-legend.png` 图例
- `c01-1024-timeline.png` / `c02-1024-settings.png` / `c03-1024-kanban.png` 1024 响应式

## 6. 发现（不阻塞）

1. **P2 体验：空状态提示在首屏下方**（**v41 已修，见 §8**）：筛选到 0 条时，时间轴网格仍占满高度，`.tl-empty`（图标 +「没有符合筛选条件的需求」）排在图表下方 y≈937，1440×950 首屏看不到，需向下滚约 100px；1024×768 同样在下方。证据：`b11-empty.png`、`b11b-empty-scrolled.png`。
2. **P3 体验：日期菜单点图表空白不关闭**（**v41 已修，见 §8**）：菜单打开后点图表区域空白不关闭（Vis 事件拦截），点筛选条空白、Esc、「关闭」按钮可关闭。证据：交互探测脚本结果。
3. **跨轮数据差异（已按主人要求还原，见 §9）**：回归开工前排期明细已有 3 行（843 / 801 / 687），比 handover 旧基线（2 行）多 687；变更日志显示 `2026-12-15 12:35:35` 由「看板」写入 687 的排期明细 / 计划开始 / 更新发布时间。2026-12-16 主人确认「687 还原」。
4. 说明：B2 计划里的「关键字搜索」当前筛选条没有该控件（只有 4 个下拉 + 只看 Adhoc），按现行设计记为不适用。

## 7. 结论

- **可发版**：核心功能、权限、数据源隔离、数据不变量、1024 响应式、控制台均通过；无阻塞项。
- §6 第 1、2 条体验问题已按主人要求在 v41 修复并复测；第 3 条 687 排期残留已按主人要求还原（见 §9）。

## 8. v41 修复复测（2026-12-16）

| 项 | 修复 | 复测结果 | 截图 |
|---|---|---|---|
| 空状态提示在首屏 | 0 条时给 `.tl-card` 加 `tl-card-empty` 隐藏 `#timeline`，空状态居中显示；恢复数据前移除类再重算 | 1440×950：`.tl-empty` y=270、h=196，首屏可见；1024×768：y=332、h=196 可见；清筛选后恢复 11 条、条块宽度正常、无横向溢出 | `fix01-empty.png`、`fix02-restored.png`、`fix04-1024-empty.png` |
| 日期菜单点图表空白 | `mousedown` 菜单外关闭监听改捕获阶段 | 菜单打开后对图表区域派发 `mousedown` 即关闭；点菜单内部保持打开；Esc、点筛选条空白仍关闭；关闭按钮/标题正常 | `fix03-date-menu.png` |
| 数据不变量 | — | 复测期间未写入：变更日志最后一条仍为 2026-12-15 12:35:35（687）；未新增 [TEST] 行 | — |

- 发布：测试部署 @41（`clasp version` 生成 41；另存在同描述版本 40）。「PD 看板 应用」仍 @1。

## 9. 687 排期还原（2026-12-16）

- 主人确认「687 还原」后执行；还原前已用 Drive 复制备份两张表：
  - 测试副本备份：`1jZQJWlyffg0kexulOlVc6yBXeJYruPjW1Z37i3ZLe7M`
  - 辅助表格备份：`12OUaoZQdX28g91sianoJvXYp_WrY-mubkqOoXhrB7W8`
- 改动（按表头名定位列）：
  - 辅助表格「排期明细」第 4 行（687 / Nikki / 2026-11-25~2026-12-11 / 12 天）清空（`batchClear`），现有数据只剩 843、801 两行；
  - 测试副本「OP List」687 行（第 7 行）的「计划开始」列 N、「更新发布时间」列 P 清空（变更日志 12/15 12:35:35 记录的原值均为空）；其余字段（OP-37122、putwall 与盘点、Nikki、12 人天、预计发布时间 12/10、Comment 等）保持不动。
- 复核：
  - OP List 687 行：N、P 为空，其它列与还原前一致；A 列非空 97 行、最后 855 不变。
  - 排期明细：仅 843、801 两行；与 handover 旧基线「排期明细 2 行」一致。
  - 刷新测试部署 @41：时间轴 11 条不报错，风险清单 16（687 回到缺计划开始，较还原前 +1），截图 `fix05-after-restore-687.png`；控制台 0 error。
  - 本次未新增 [TEST] 行、未发邮件、未动正式表。

## 10. 测试副本换入正式表最新数据（2026-12-16）

- 主人批准只读正式表 `1HrfnB-...`，并将 OP List + Closed OP 替换到测试副本；正式表全程只读（仅 Sheets API 读取与 copyTo），未写入、未改页签、未装触发器。
- 替换前备份测试副本：`12fg-fE0IhcsfglpBznN02uvQ1txE9RMgYZg373WyK8M`。
- 做法：用 `copySheet`（copyTo）把正式表 OP List / Closed OP 复制成「OP List NEW」「Closed OP NEW」到测试副本，按测试副本列结构微调，再删除旧的两页、改名。
  - OP List：在 I 插入「BSA期望」（留空）、N 插入「计划开始」（留空）；正式表当前「BSA Exp」列的值与原副本「10/13 Exp」一致，映射到 J「10/13 Exp」；清掉 R1「New No.」与 S1 `=max(A:A)+1`，保留 T1 流程说明；分区标题/底色/数据验证/超链接随 copyTo 保留。
  - Closed OP：在 M 后插入 5 列 N–R（完成日期、确认截止时间、计划开始、更新发布时间、10/13 Exp），值按「正式表没有的列留空」；两个透视表随之到 T2、W2。
- 导入后状态：OP List 106 条需求（1.需求中 13、2.待确认 41、3.待开发 15、4.开发中 8、5.测试中 3、6.已完成 14、9.Hold 11、未填 1；3 条无编号），Closed OP 487 行；辅助表格未动。
- 看板验证（测试部署 @41）：时间轴 28 条、状态看板 28 张、风险清单 39 项、例会正常；截图 `import-prod-timeline.png`、`import-prod-kanban.png`、`import-prod-risk.png`、`import-prod-meeting.png`。风险清单比之前多，是因为正式表没有「计划开始」「完成日期」等列，导入后按「正式表没有的列留空」。

## 11. 滚动页面后时间轴自动撑高修复（2026-12-17，v42）

- 现象：页面往下滚动后，时间轴容器会自动变高，最后一个泳道（James Wu 临时投入）下面出现大片空白。
- 根因：`timelineMaxHeight()` 用 `getBoundingClientRect().top`（相对视口）计算 `innerHeight - top - gap`。页面滚动后 rect.top 变小甚至为负，任何触发 `fitTimelineHeight()` 的操作（窗口 resize、时间轴重画等）都会把高度按滚动距离越撑越大。实测 1440×950：滚动 266.5px 后触发 resize，`#timeline` 高度从 652 → 919（+266.5），文档高度 1216 → 1483。
- 修复（[js_timeline.html](file:///d:/code/ops-op-board/src/js_timeline.html#L201-L206)）：改用文档坐标 `rect.top + (window.scrollY || document.documentElement.scrollTop || 0)`，再算 `innerHeight - top - gap`，页面滚动不影响高度。
- 复测（测试部署 @42，1440×950）：滚动 350px 后触发 resize，`#timeline` 高度 652 → 652、文档高度 1216 → 1216，滚回顶部仍 652；截图 `grow-repro.png`（修复前撑到 919）、`grow-fixed-after-scroll.png`、`grow-fixed-top.png`。未写任何业务数据。
- 发布：测试部署 @42；「PD 看板 应用」仍 @1。

## 12. 发布缓冲期与拖动 ETA（2026-12-17，v43，D29）

### 12.1 需求与设计（D29）

- 场景一（默认）：预计/更新发布时间就是发布日，资源投入到发布日，现有逻辑不变。
- 场景二（缓冲）：排期明细先做完（如 801 明细 12/12 结束），ETA 是 12/18；中间几天不投入，只是发布缓冲。
- 规则：未归档 + 有排期明细 + 有效 ETA（更新发布时间优先，否则预计发布时间）晚于明细最晚结束日，且间隔 ≥ 1 个工作日 → 生成缓冲 `{start: 结束日次日, end: ETA, workdays, lane}`。
- 四个已确认选项：①按人视图只画最晚结束者泳道，按需求视图画父行汇总条后；②存在缓冲时改排期明细保留更晚 ETA（只有新结束日 > 当前 ETA 才后推，D28 修订）；③浅灰蓝斜纹 +「缓冲 N 天」；④时间轴 + 悬停小卡 + 图例。
- 代码：`Schedule.js` `buildReleaseBuffer_`、`BoardData.js` `buildItem_`（`item.buffer` 独立于 `item.segments`，不计入负载/人天）、`ScheduleEtaSync.js` `shouldSync = next && (!beforeEffective || next > beforeEffective)`；前端 `js_timeline_items.html`、`js_timeline.html`、`js_schedule_edit.html`、`js_local_item.html`、`js_card.html`、`css_main.html` 等。
- 缓冲段可拖右端改 ETA：走 `apiUpdateField(item.number, ETA, oldEta, newEta, '')`；早于明细最晚结束日拒绝；`newEta === lastEnd` 时缓冲消失；历史快照无 `buffer` 字段需点「刷新」或等快照过期重建。
- 文档：设计文档顶部显眼引用块 + D29 + §6.4 + §8.1；`handover/01-看板功能说明.md` 顶部显眼说明 + 规则表 + §5/§6；均写明「排期同步是单向的：改排期明细 → 回写 OP List 发布日，直接改 OP List 发布日不反写排期明细」。

### 12.2 验证（测试部署 @43，测试副本）

- 测试前备份：测试副本 `1rNwoLY6vYuYRNRWmgqKXVHufZCxRzA7tvyByV2J1dRQ`，辅助表格 `1oZAiT0jYgo1hwsfmXhHZnDLAZIfxD4ANaDWlRYl-ZA4`。
- 801 实测（OP-38307，真实行只读）：条块 11/26–12/12，后接浅灰蓝斜纹「缓冲 4 天」延伸到 12/18，位于 Jun Qu 泳道；按需求视图父行汇总条后同样显示缓冲段，ETA 旗标在缓冲之后；悬停提示显示「缓冲 12/13–12/18 · 4 个工作日 · 不计入投入，拖动右端可调整发布日」；小卡片、图例显示缓冲说明。截图 `buffer-801-default.png`、`buffer-801-req.png`、`buffer-801-card.png`、`buffer-801-legend.png`、`buffer-801-final.png`。
- [TEST] 9999 测试行（新建带 [TEST] 的测试数据，测完已清）：
  - 拖缓冲段右端 12/18 → 12/17：本地 `effectiveEta=2026-12-17`，`buffer` 12/13–12/17 共 3 天；OP List O=12/18/2026 保留、P=12/17/2026 写入成功。截图 `buffer-test-item.png`、`buffer-eta-dragged.png`。
  - 拖明细 +2 天到 12/14：ETA 保持 12/17（保留更晚 ETA），buffer 变 12/15–12/17 共 3 天，OP List N=12/3/2026、P 仍 12/17，toast「排期已保存 撤销」。截图 `buffer-detail-earlier.png`、`buffer-detail-moved.png`。
  - 点撤销：明细恢复 12/01–12/12，buffer 恢复 12/13–12/17，toast「已撤销」，表格日志有撤销同步记录。截图 `buffer-detail-undo.png`。
- 801 需求视图截图与上列截图均已逐张打开查看。

### 12.3 测试数据清理与恢复

- 测试期间看板 `apiUpdateField` 触发 `sortDevelopment_` 重排了 Developing 部分真实行顺序；已用备份 `1rNwoLY6vYuYRNRWmgqKXVHufZCxRzA7tvyByV2J1dRQ` 的 OP List 复制恢复为新 sheet（旧 sheet 已删除），A1:Q120 与备份逐行比对 `diffs 0`。
- **2026-12-17 03:29 复验（缓冲段拖动 → OP List）**：复验前备份测试副本 `1F4D1MDv_Cj-d8uBfhg4hz2Ed4pjnNHTTO1O9Dst8Xa0`、辅助表格 `1iH3t6vKrSVM4k-cciiMvGUjrOBjWgspkiWwvU_aPOuM`；新建 `[TEST]` 9999（OP List 第 114 行，Jun 12/01–12/12，预计发布 12/18）。在按人视图把 9999 缓冲段（4 天）右端从 12/18 拖到 12/17：看板即时 `effectiveEta=2026-12-17`、`buffer` 变 12/13–12/17（3 天），约 6 秒后 toast「已保存，发布日期同步为 12/17」。表格核对：OP List 9999 行「预计发布时间」仍为 `12/18/2026`、「更新发布时间」已写为 `12/17/2026`；「排期明细」未改（仍是 Jun 2026-12-01~2026-12-12、10 天）；「变更日志」第 336 行：`2026-12-17 03:29:23 | william.he@yamibuy.com | 9999 | 更新发布时间 | （空） | 12/17/2026 | 看板`。排序另写日志 337–344 并重排 Developing。清理：OP List 再次用备份复制页恢复（sheetId `367135904`，旧 sheet 已删除），A1:Q340 与备份 `diffs 0`；排期明细第 7 行清空、变更日志 336 行起清空；刷新看板 `has9999=false`、801 缓冲仍 12/13–12/18（4 天）、0 error。
- 辅助表格：排期明细 9999 行已清空（回到 843/801/854 三行），测试期变更日志已清空（回到 335 行）。
- 最终刷新：页面无 9999，801 buffer 正常（`{start:'2026-12-13', end:'2026-12-18', workdays:4}`），控制台 0 error、0 page error；正式表全程只读、未写入、未装触发器；未发邮件。
- 发布：测试部署 @43；「PD 看板 应用」仍 @1。
