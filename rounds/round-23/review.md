# Round 23 审查（4 项交互优化）

- 日期：2026-12-20
- 测试部署：**@82**
- 正式部署：**未推**，仍 v7 / @7

## 结论

通过（测试环境），正式待主人确认。

## 依据

1. **短条块文字**：根因是 vis 选中替换 `.it` 节点且不触发 changed；最终用 MutationObserver 只监听条块内部 childList + rAF 合并 `pinPointLabels + updateEdges`，并在卡片/信息栏/拖动取消处补触发。实测点击卡片期间与关闭后 `.bar-out` 均 visible 170px、类完整。
2. **铃铛角标**：去掉 border-box 扣高，改 inline-flex + 外扩白环；`formatBellBadge()` 常量覆盖 1 位/2 位/99+；实测 1/9/10/99/100/999 文字中心偏差 ≤0.25px，真实数量写 aria-label/title。
3. **顶部吸顶**：topbar/tabs/filterbar 桌面 sticky 平级，tabs/filterbar 双层贴顶，滚动阈值挂 `is-page-scrolled` 渐显阴影；≤1180px/≤680px 退回 topbar 随页面滚走（tabs/filter 接手）；最大化强制 filterbar static、清零 scroll-padding，实测进出最大化状态恢复正确；页签滚动位置记忆；`bell-panel`/帮助防飘离。
4. **图例/使用说明**：图例改 4 组真实状态色微缩条块并补全负载/逾期/终态/缓冲/日历等编码，修掉 9 Hold 不上看板却列出、→ ⌘ 不生效等不准确文案；使用说明重写为 4 组，补齐季度/最大化/周卡片/负载下钻/本次保留范围；弹层统一标题栏、关闭按钮、Esc、互斥、视口夹取与滚动收起。
5. **约束**：仅改展示层与交互（文本、样式、观察/重算触发），不改数据计算/权限/接口/写回；测试只用内存假数据并还原，未写表格；console 0 errors；最大化主流程实测通过。
6. **文件**：新增 `js_legend.html`（178 行）、`js_sticky.html`（111）、`js_item_refresh.html`（30），从 `js_timeline.html` 移出图例相关 36 行（872 → 849，仍超既有 800 但未恶化）；`css_main.html` 602 行；新函数均加中文注释并提取常量。

## 遗留/提醒

- 正式环境仍未推；`git` 本地改动待提交，push 需主人确认。
- 桌面 769 高屏下三层吸顶共 135px，这是按 Gemini 权衡后的方案；若主人觉得仍占高度，可再评估把 topbar 滚动态压成单行（当前未做，避免过度设计）。
- 帮助文案按真实能力写 Ctrl + 滚轮（vis 配置只监听 ctrlKey），未写 ⌘。
