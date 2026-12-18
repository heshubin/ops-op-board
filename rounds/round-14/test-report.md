# Round 14 测试报告（状态看板拖动反馈修复）

- 日期：2026-12-19
- 测试项目：**v66**（固定部署 @66）
- 正式环境：未推，仍 v7 / @7
- 数据安全：仅改前端 CSS 与颜色计算函数，未改后端/写回/权限；未操作测试表或正式表。

## 静态检查

- `node check-ops-p1.js` → `checked 70 bad 0`、`index include count: 32`。
- CSS 花括号与 `<style>` 标签检查通过。
- 回读测试项目 77 个文件 SHA256 与本地一致（`changed: 0`）。

## 代码核对

1. `hexTint_('#3b82f6', 0.14)` 混白结果约为 `#e9f0fd`（不透明），用于 `--col-active`；空列 22% 更深。`--col-active` 只被 `.kcol.is-drop-target` 使用（`background: var(--col-active, var(--col-bg))`），替换后不再出现半透明底叠画布的灰闪。
2. 拖动 ghost 规则优先级：`.kcol .kcard.drag-ghost`（0,3,0）+ `:hover`（0,4,0），高于 `.kcol .kcard:hover`（0,3,0）与 `css_brand .kcard:hover`（0,2,0），拖动时 `rotate(1.2deg) translateY(-1px)` 始终生效；`transition: none` 避免倾斜被过渡吃掉。
3. `--col-color` 由 `applyStatusColor_` 写在列元素上，ghost 位于 `.kcol` 内可继承到 `inset 3px 0 0 var(--col-color, var(--blue))`，恢复左侧状态色细条。
4. 拖拽流程未动：`onCardDragStart` / `onMove` / `onEnd` / `onCardDropped` / `reopenArchivedCard_` / `saveArchivedStatusCard_` 未改；droptarget 的 `border-color`、`.klist` 高亮、label 与空列「松手」均在。

## 浏览器实测

- 本轮 Playwright MCP 仍不可用，`browser_use` 仍被 Google 登录拦截，未能真实拖拽录屏；请主人在已登录浏览器打开测试 @66 拖动卡片确认：
  - 拖动时卡片保持蓝色浅底 + 两侧阴影 + 左侧状态色细条 + 轻微倾斜浮起；
  - 拖过有卡片/空列时，目标列是饱满的状态色浅底 + 状态色边框 + 外圈光晕，没有半透明发灰/闪烁。
- 测试入口：`https://script.google.com/a/macros/yamibuy.com/s/AKfycbxedk4Dl0KtwjfggtngjBr1E7lhkPPLC6-cpOYitJoMGZID91yxJtu8vuk_olkuAiKV-A/exec?v=66`
