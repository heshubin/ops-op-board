# Round 14 审查（状态看板拖动反馈修复）

- 日期：2026-12-19
- 测试部署：@66（静态 & 哈希验证；浏览器工具本轮不可用）
- 正式部署：未推，仍 v7 / @7

## 1. 对照反馈

- 主人反馈：P2 之后状态看板拖动时的动态反馈不如上一版好看。
- 定位两处退化：
  1. P2 把列底改为纯灰 `--surface-2`，但拖拽目标高亮仍用半透明 `rgba` → 高亮从实色变半透明叠底，发灰且像闪烁；修复为混白不透明浅色 `hexTint_`（非空 14% / 空列 22%）。
  2. `.kcard.drag-ghost` 微倾角 `rotate(1deg)` 可能被更高优先级 hover 规则覆盖；P2 又移除了卡片左侧状态色边，导致拖动卡片识别度下降。修复为高优先级 `.kcol .kcard.drag-ghost`（含 `:hover`）固定 `rotate(1.2deg) translateY(-1px)` + `transition:none` + 蓝色浅底 + 阴影 + `inset 3px 0 0 var(--col-color)` 状态色细条。

## 2. 红线检查

- 未改拖拽/保存/权限/后端接口；未改数据；`prefers-reduced-motion` 的 `.kcol .kcard` 过渡关闭仍生效（`transition:none` 也在 ghost 上）。
- 未推正式；仍等主人核对测试 @66 后一并推 P1 紧凑化 + P2 + 本次修复。

## 3. 遗留

- 浏览器录屏验证本轮未能执行（Playwright MCP 不可用、browser_use 无 Google 登录态），需主人实际拖动确认；若倾斜角度希望更明显/更克制，可直接调 `rotate(1.2deg)`。
