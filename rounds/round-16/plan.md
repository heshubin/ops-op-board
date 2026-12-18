# Round 16 计划（P3 风险清单与例会视觉精修，只改效果）

- 日期：2026-12-19
- 起因：主人要求继续多 UI 视觉优化（只改效果不改功能）；Gemini MCP 仍不可用（agy 后端报错），由当前 agent 按 `rounds/round-8/ui-refresh-proposal.md` §5.4/§5.5 直接实施 P3 视觉层。
- 测试部署：@67 → **@68**；正式环境仍 v7 / @7（未推）。

## 范围（只改显示，不改点击/权限/写回/接口）

1. 风险清单：
   - 顶部汇总条：始终显示「共 X 项风险 · Y 项数据问题」，再加原有无风险组胶囊；白底卡片条。
   - 风险组按严重度排序：逾期/超载 → 缺 ETA/Owner/优先级/明细/缺计划 → 数据问题。
   - 表格状态胶囊由高饱和实心块改「柔和浅底 + 状态色浅描边 + 深字」（`statusPill` 仍返回同一个 `span.pill`）。
   - 卡片顶对齐（`align-items: start`）取消强制等高；说明列最小宽 220px 防孤字；数据问题表 Project Name 上限 340px；数值/日期 `tabular-nums`；行 hover 浅灰底。
   - 空状态加 √ 圆形小图标。
2. 例会：
   - 三栏卡片 `max-height: 280px` 内部细滚动条；空状态改柔和虚线框 + 圆形图标。
   - 变更记录「谁改的」去掉 `@yamibuy.com` 后缀（`MEETING_EMAIL_SUFFIX` 常量）。
   - `W1` 当周表头由粉红改 `--blue-soft` 底 + `--blue` 字；卡片 chip 与计划表统一用 Token（`--border-subtle` / `--surface-2` / `--radius-sm`）。
   - 新增 `@media print` 打印样式：隐藏页头/Tab/筛选/浮层，临时取消例会三栏限高（纯 CSS，无运行入口）。
