# Round 23 计划（4 项交互优化：短条块文字、铃铛角标、滚动吸顶、图例/使用说明）

- 日期：2026-12-20
- 来源：主人提出 4 项交互优化，要求「先分析代码和描述，把结果最终给到 gemini 再去分析和完善，最终使用 gemini 的能力，gemini 选用最适合解决我下述问题的模型以及思考等级调到最高」。
- 当前测试版本：@78；正式环境：未推（v7 / @7）。
- Gemini 通道：网页版 `https://gemini.google.com/app/f4c7b285f8b8cf1e`（共用 playwright 浏览器，已登录 william.he@yamibuy.com Pro），模式选「Carbon（代码和复杂工作）」+ 思考等级「高（超级详尽）」。

## 代码分析结论（送 Gemini 前）

### 1. 短需求条块点击浮窗后描述消失
- 现象：窄条块（如 1 天宽 28px）在 v78 用 `.bar-out` 溢出显示完整描述；点击后弹出小卡片，卡片开着和关闭后条块描述都消失了。
- 根因（浏览器打点实证）：点击时 vis-timeline 在同一个 `.vis-item` 内把 `.it` 节点整体替换成新节点（旧节点断开、同盒子，新 `.it` 只有 `it role-seg`），期间 `updateEdges()` 调用次数 0；而 `text-off / out-right / show-out` 和盒子的 `out-label` 都是 `updateEdges()` 加上的，所以全部丢失。卡片开着时手动调用一次 `updateEdges()` 立即恢复（`.bar-out` 可见 170px），关闭卡片后仍保持；关闭卡片不会取消 vis 选中（`vis-selected` 还在）。
- 相关：`js_card.html` `openItemCard` / `closeItemCard`；`js_timeline.html` `onTimelineClick`、`doubleClick`、`selectDraggableOnHover` 的 `setSelection`、`restoreHoverSelection`；`js_timeline.html` `updateEdges`、`placeOutLabels_`；CSS `.bar-out`。
- 方向：选中重绘后补调 `updateEdges()`（rAF/下一帧），覆盖卡片开/关、双击开信息栏、可拖条块 hover 选中、重画恢复选中；卡片打开期间文字不隐藏。

### 2. 铃铛提醒角标不居中 + 1 位/2 位/>99
- 现状 CSS：`.hdr-bell .badge` 17×17、`line-height:17px`、`border:2px solid #fff`、`box-sizing:border-box` → 内容高只剩 13px，行高 17px 导致上下偏移；横向也被 min-width/padding 挤得不居中。实测数字 2 时 18×17。
- 现状 JS：`js_admin_panels.html` `renderBell()` 直接 `String(reminders.open)`。
- 方向：Flex 居中、`line-height:1`、统一圆角胶囊、`tabular-nums`；1 位圆形、2 位及 `99+` 自适应加宽不跳动；>99 显示 `99+`（≥100），99 仍显示 99；真实数字写进 `title`/`aria-label`；提取常量和格式化函数。

### 3. 滚动吸顶（需深入拆解）
- 实测（1536×769 时间轴页）：topbar 52 + tabs 44 + filterbar 39 + toolbar 30 + team strip 98 + tl-card 489 + pending 629，文档总高 1446；滚到待排期时顶部全滚走。全吸顶最多占 135px（topbar+tabs+filter）甚至 263px，占屏比高。
- 各块均为普通文档流（topbar relative，tabs/filterbar static）；最大化 `body.tl-max`：隐藏 topbar/tabs/#tl-pending，JS 把 `#filterbar` 移到 `#view-timeline` 顶部，原生全屏，退出时放回；drawer top 由 `placeDrawerBelowHeader()` 按 topbar bottom 计算；铃铛面板 fixed top:58；图例 absolute 相对 #view-timeline；帮助/日历 fixed；`fitTimelineHeight()` 用文档坐标；≤1180px 页头折两行。
- 需 Gemini 决策：是否合理、吸哪些、吸顶形态（静态 sticky 堆叠 / 滚动后收缩 / topbar 滚走只留 tabs+filters）、自然贴合与阴影过渡、与最大化/浮层/滚动的兼容，以及备选方案。

### 4. 图例 / 使用说明准确性与精修
- 图例现状 9 项 + 日历例外追加；不准确/缺失：`barStyleOf_` 终态含 9 Hold + Closed OP 也灰，1/2 与未知/空状态虚线；图例漏 9 Hold / Closed OP；条块实际按状态色 `--st-1..6` 着色（实线/虚线 + 左 3px 状态条 + 同色浅底），图例 swatch 仍是固定黄/蓝/灰；未解释负载块（0 灰 / 1–79 绿 / 80–100 黄 / >100 红、日期+百分比、⚠、William 天数）、泳道黄红浅底、开发逾期红框/确认逾期橙框、窄条溢出文字等；弹层无关闭按钮、Esc 不关图例。
- 使用说明现状 7 条：漏工具栏「季度」、团队周卡片折叠、点击负载块看明细、最大化/退出、图例、筛选条、窄条溢出等；需核对拖动权限（技术/管理员 EDIT_SCHEDULE）等表述；弹层互斥/定位/Esc 体验需统一；精修视觉但不啰嗦。
- 方向：准确审计 → 图例分组与文案（按编码类型分组、用真实状态色，保留来源说明）→ 使用说明分组重写（查看与缩放 / 条块与排期 / 负载与周卡片 / 日历与管理员 / 显示与最大化）→ 弹层视觉与交互规范（宽度/分组/字号/间距/关闭/Esc/互斥/滚动定位/z-index）。

## 下一步
1. 等待 Gemini（Carbon + 思考等级高）返回最终实施方案。
2. 按 Gemini 方案实现 4 项改动，只改展示层与交互，不改功能/数据/权限。
3. 推送测试环境并逐个真实验证（1/2/3 位与 99+ 角标、短条块点击卡片、滚动态与最大化、图例/说明文案与弹层），截图走查。
4. 更新文档与 commit；正式环境是否推送待主人确认。
