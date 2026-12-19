# Round 23 测试报告（4 项交互优化）

- 日期：2026-12-20
- 测试项目：**v82**（部署 @82；测试项目 `1T__...`）
- 正式环境：未推，仍 v7 / @7
- 数据安全：只在浏览器内存里临时改 `OB.data.reminders.open` / `OB.data.calendar.entries` 做展示测试并已还原；未写任何表格，未触发邮件。

## 1. 短需求条块点击浮层后文字保持（v82 实测）

时间轴 → 按人 → 8 周 → 上一周，窄条块（宽 28px）点击前：
- `.it` = `it role-seg text-off out-right show-out`，`.bar-out` visible、宽 170px。

鼠标点击该窄条块后（小卡片打开期间）：
- `.item-card` 打开；`.it` 仍为 `it role-seg text-off out-right show-out`；`.bar-out` visible、宽 170px、right=596（未超出面板）；`showOutTotal=2`（未丢失）。
- 点卡片「关闭」后：卡片关闭、条块仍 `show-out`、`.bar-out` visible 170px。
- 截图 `C:\Users\Willi\rounds\round-23\shots\v81-card-open-bar-text.png`（@81 已含修复，@82 复测一致）已逐张打开查看。
- 中途版本记录：@79 只有 rAF（时序晚于重绘，失败）；@80 加 MutationObserver（仍失败，因 rAF 只调 pinPointLabels 未调 updateEdges）；@81 修正后通过。

## 2. 铃铛角标（v81/v82 实测）

用 `renderBell()` 在内存里依次设置 `reminders.open`（测完还原为 2）：

| 数量 | 文本 | class | 外框（宽×高） | 文字中心相对角标偏差 | aria-label |
|---|---|---|---|---|---|
| 1 | 1 | is-single | 16×16 | dx 0 / dy 0 | 待处理提醒 1 条 |
| 9 | 9 | is-single | 16×16 | dx 0 / dy 0 | 待处理提醒 9 条 |
| 10 | 10 | is-double | 21×16 | dx 0 / dy 0 | 待处理提醒 10 条 |
| 99 | 99 | is-double | 21×16 | dx 0 / dy 0 | 待处理提醒 99 条 |
| 100 | 99+ | is-overflow | 26×16 | dx 0 / dy -0.25 | 待处理提醒 100 条 |
| 999 | 99+ | is-overflow | 26×16 | dx 0 / dy -0.25 | 待处理提醒 999 条 |
| 0 | 无 badge | - | - | 不显示 | 提醒（无待处理） |

- 1 位为正圆，2 位与 99+ 自动变胶囊；文字用 Range 实测中心与角标中心偏差 ≤0.25px，居中解决。真实数量保留在 aria-label/title。
- 铃铛面板打开时 top 改为铃铛 bottom + 6px（v81 实现，桌面吸顶/窄屏折行自适应）。

## 3. 顶部吸顶 + 最大化（v81/v82 实测）

1536×769 时间轴页：
- 未滚动：topbar y=0 h=52，tabs y=52 h=44，filterbar y=96 h=39，`--sticky-tabs-top=52px`、`--sticky-filter-top=96px`、`--sticky-total-h=135px`。
- 滚动到 320px：body class=`is-page-scrolled`；topbar/tabs/filterbar 的 y 仍为 0/52/96；topbar/tabs `position: sticky`；filterbar 有 `0 6px 16px -6px` 等阴影；`scroll-padding-top=135px`。
- 窄屏 1100×769：topbar 高 84，`position: relative`（随页面滚走）；tabs sticky（top 变量 0px）、filterbar top 变量 44px，进入窗口后依次贴在视口顶部 0/44。
- 最大化：点最大化后 body `tl-max`；topbar display=none；`#filterbar` 父节点为 `view-timeline`，`position: static`、`top: auto`、无阴影；`scroll-padding-top: 0px`；退出后 filterbar 回 BODY、`position: sticky`，`--sticky-total-h=135px`。
- 切页签滚动记忆：时间轴滚 320 → 点风险清单回到 0（风险清单文档高 2165，滚动 150 时 topbar/tabs/filter 仍 0/52/96）→ 切回时间轴恢复 320 且保持吸顶。
- 滚动态截图 `C:\Users\Willi\rounds\round-23\shots\v81-sticky-scrolled.png` 已打开查看：顶部三层贴合、毛玻璃筛选条带轻阴影，内容未出现空白吸顶条。

## 4. 图例 / 使用说明（v82 实测）

- 图例：弹层 `680×366`，x=817 y=177，完全在视口 1536×769 内；4 组标题「排期条状态 / 风险与节点 / 产能与负载 / 周期与日历」；含虚线未确认、实线已确认、终态/已归档、缓冲期、开发逾期、确认逾期、◆ 确认截止、⚑ 发布日、今天 12/20（日）、Adhoc、负载四色、⚠、泳道饱和/超载、统计窗口、表头标记；`#tl-legend-cal-slot` 存在。模拟一条 `放假 12/25` 内存数据后调用 `renderLegend()`，槽位出现 `放假 12/25`（1 条，之后已还原并重绘）。图例截图 `v81-legend.png` 已查看，分组清晰、色块对齐、无裁切。
- 使用说明：弹层 `440×447`，x=1088 y=174，在视口内；4 组「浏览与视图 / 条块与排期 / 产能与负载 / 日历标记（管理员）」；文案含「季度」「Ctrl + 滚轮」「周卡片」按钮可收起/展开、负载下钻、最大化/Esc、本次打开保留缩放滚动等；不含不支持的 ⌘；截图 `v81-help.png` 已查看，分组与列表清爽。
- 互斥与 Esc：图例打开时点帮助 → 图例关闭（aria-expanded=false）、帮助打开；Esc 关闭帮助；最大化下打开图例按 Esc 只关图例、body 仍 `tl-max`，再按 Esc 退出最大化；真实鼠标点图例后真实 Esc 也能收起。`aria-haspopup/expanded` 同步。
- 与滚动兼容：帮助/日历弹层打开时页面滚动超过 24px 自动收起（js_sticky），避免 fixed 弹层飘离按钮。

## 5. 其它

- 控制台：`console_messages` 0 errors / 1 warning（既有 GAS 提示）。
- 静态检查：`node check-ops-p1.js` → `checked 73 bad 0`，`index include count: 35`。
- 文件：`clasp push` 后临时目录回读哈希核对 REMOTE MATCHES LOCAL（v79 时验证过），v82 推送 Pushed 80 files 并部署 @82。
- 未回归项：未改拖拽落库逻辑、权限、冲突检测、日历保存、延期、负载计算、邮件、发布日期同步；仅新增展示层补算与样式/文案。
