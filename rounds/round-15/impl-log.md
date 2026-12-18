# Round 15 实现记录（恢复状态看板彩色列/空列视觉效果）

- 日期：2026-12-19
- 测试部署：@66 → **@67**
- 正式环境：未推，仍 v7 / @7

## 改动（`src/css_main.html`）

1. `.kcol`：背景由纯灰 `--surface-2` 恢复为状态浅底 `var(--col-bg, var(--surface-2))`；边框由 `--border` 恢复为状态浅色 `var(--col-border, var(--border))`；保留顶部 3px `--col-color` 状态色条与 `--radius-md`。
2. `.kcol h3`：底部分隔线改 `var(--col-border, var(--border-subtle))`；新增 `.kcol h3 > span:first-child { color: var(--col-color, var(--text)); }` 恢复彩色状态名。
3. `.kcol h3 .n`：计数胶囊恢复白底 + 状态色字 + 状态浅色边框（`background: var(--surface); color: var(--col-color); border: 1px solid var(--col-border)`），保留等宽数字。
4. `.kcol.is-empty`：恢复 `background: var(--col-bg)`（空列 `--col-bg` 为状态色 14% 浅底）+ `border: 1px solid var(--col-border)`（状态色 40%）+ `border-top: 3px solid var(--col-color)`，与截图一致；去掉上一版灰底灰虚线。
5. `.kcol.is-empty h3 > span:first-child`：恢复状态色 `color: var(--col-color)`，继续 `writing-mode: vertical-rl; text-orientation: mixed`。
6. `.kcol.is-empty h3 .n`：计数胶囊白底 + 状态色字 + 状态浅色边框。
7. `.kcol.is-empty .klist`：恢复 `border: 1.5px dashed var(--col-border)` + `background: rgba(255,255,255,.55)`；恢复 hover `background: rgba(255,255,255,.88); border-color: var(--col-color)`（只加底色反馈，不改变宽度）。
8. `.kcol.is-empty .empty`：恢复 `color: var(--col-color, var(--text-3))`、`opacity: .85`。
9. 保留不变：拖拽目标高亮 `--col-active` 不透明浅色、ghost 倾斜/状态条、卡片拖拽/保存/权限/空列点击展开/折叠与 `KANBAN_RAIL_OPEN` 逻辑。

## 验证

- 静态检查 `checked 70 bad 0`、`index include count: 32`。
- 测试 push → version v67 → 固定测试部署 @67；回读 77 个文件与本地 SHA256：`changed: 0`。
- Playwright MCP 仍不可用；待主人在已登录浏览器刷新 @67 确认视觉。
