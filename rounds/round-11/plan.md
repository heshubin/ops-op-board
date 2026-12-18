# Round 11：UI 升级 P0 设计 Token 地基

- 日期：2026-12-18
- 作者：William.He
- 依据：`rounds/round-8/ui-refresh-proposal.md` 第 4 节（Token 与五态交互）、第 8 节（已确认配置：Linear 极简冷灰风 / 分阶段 P0→P4）、第 9 节（Trae + GAS `.html` 标签保护与执行规范）
- 本轮范围：只做 P0（设计 Token 地基 + 基础硬编码色值映射），不动 P1 及之后 DOM 结构，不碰 JS/后端/写回逻辑。

## 现状检查

- `css_main.html` 既有 `:root`：`--bg/--card/--ink/--sub/--line/--soft/--blue/--navy/--red/--amber/--green/--grey/--radius/--shadow`、U12 按钮变量（`--btn-gap/--btn-h/--btn-h-small/--btn-min-w`）、U13 品牌变量（`--brand/--brand-dark/--brand-tint/--brand-ink/--danger`）、动效（`--ease/--t-fast`）。
- `css_brand.html` 只有一个 `:root { --logo-img }`；过渡使用 `--t-fast/--ease`；键盘焦点用品牌红 rgba 硬编码；hover 阴影硬编码。
- `css_ux3.html` 无 `:root`；含日历标签、浮层/设置弹窗、人员表等组件级硬编码色值（本轮按 P0 文件范围不改，留给 P1/P2/P4 对应阶段迁移）。
- 五态分布：Hover 分散在 `css_main`/`css_brand`/`css_admin`/`css_dialogs`；Focus-visible 只在 `css_brand`（红环）；Disabled 在 `css_dialogs`；Saving 在 `css_main`（`.is-saving` 条块/卡片）与 `css_dialogs`（`.kcard.is-saving`）；缺少统一的基础规则与 `is-saving` 按钮旋转圆环。

## 方案

1. 在 `css_main.html` 定义完整 Token：品牌/主操作色、冷灰中性色阶、四套语义色、流程状态色 `--st-1..6/--st-closed`、圆角/阴影/Z-index、字体栈/动效/焦点环；既有 U12/U13 变量名保留并映射到新 Token（旧页面零改动兼容）。
2. 映射 `css_main.html` 中基础硬编码色值到新 Token（表面、边框、文字、语义胶囊、看板默认色、风险/提示/弹窗/时间轴网格与浮层等）。
3. 在 `css_main.html` 增加全局五态交互基础：`:focus-visible` 焦点环、`.is-selected`、`:disabled`、按钮 `.is-saving` 圆环、`.tnum/.num` 等宽数字；`html,body` 使用 `--font-sans` 与 `tabular-nums`。
4. `css_brand.html` 的 hover 阴影与键盘焦点环改用 `--shadow-sm` / `--focus-ring`；保持 `<style>` 标签完整。
5. 测试环境部署 v56 核对；本轮不推正式，待主人核对后再推进 P1。
