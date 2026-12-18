# Round 14 实现记录（状态看板拖动反馈修复）

- 日期：2026-12-19
- 测试部署：@65 → **@66**
- 正式环境：未推，仍 v7 / @7

## 改动

1. `src/js_kanban.html`
   - `applyStatusColor_` 的 `--col-active`：`hexToRgba_(color, empty ? 0.24 : 0.12)` → `hexTint_(color, empty ? 0.22 : 0.14)`（不透明浅色）。
   - 新增 `hexTint_(hex, ratio)`：解析 6 位 hex 混白；非法值回退 `#f1f5f9`。
   - 拖拽逻辑、`onStart/onMove/onEnd`、`KANBAN_RAIL_OPEN`、权限判断均未改。
2. `src/css_main.html`
   - 在 `.kcol .kcard:hover` 之后新增：
     - `.kcol .kcard.drag-ghost`：`opacity: .62; background: var(--blue-soft); border-color: var(--blue-border); box-shadow: var(--shadow-md), inset 3px 0 0 var(--col-color, var(--blue)); transform: rotate(1.2deg) translateY(-1px); transition: none;`
     - `.kcol .kcard.drag-ghost:hover`：同样保持倾斜/背景/阴影，避免被 hover 规则覆盖成 `translateY(-1px)`。

## 验证

- 静态检查 `checked 70 bad 0`、`index include count: 32`。
- 测试 `clasp push` → `version v66` → 固定测试部署 @66；回读 77 个文件与本地 SHA256：`changed: 0`。
- 本轮会话 Playwright MCP 仍不可用，未做真实浏览器拖拽录屏；待主人在测试 @66 拖动验证手感。
