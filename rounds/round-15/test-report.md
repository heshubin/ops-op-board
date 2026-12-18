# Round 15 测试报告（恢复状态看板彩色列/空列视觉效果）

- 日期：2026-12-19
- 测试项目：**v67**（固定部署 @67）
- 正式环境：未推，仍 v7 / @7
- 数据安全：只改 `src/css_main.html`；未触碰任何表格、脚本逻辑、接口、权限。

## 静态检查

- `node check-ops-p1.js` → `checked 70 bad 0`、`index include count: 32`。
- CSS `<style>` 标签与花括号平衡通过。
- 回读测试项目 77 个文件 SHA256 与本地一致（`changed: 0`）。

## 效果核对（对照截图）

| 元素 | 旧版截图 | 当前 v67 |
|---|---|---|
| 空列整列底色 | 状态色浅底（1 紫、2 橙） | `--col-bg`（空列状态色 14% 混白） |
| 空列外框 | 状态色实线圆角 + 顶部 3px 状态色条 | `1px solid var(--col-border)` + `border-top: 3px solid var(--col-color)` + `--radius-md` |
| 状态名/计数 | 状态色文字 + 白底状态色描边胶囊 | `h3 > span:first-child` 与 `.n` 均用 `--col-color` / `--col-border` |
| 拖入区 | 浅白底 + 状态色虚线圆角框 | `.klist` `1.5px dashed var(--col-border)` + `rgba(255,255,255,.55)` |
| 「拖入改状态」 | 状态色竖排文字 | `.empty` `color: var(--col-color)` + `vertical-rl / mixed` |
| 非空列 | 轻微状态色背景 + 状态色描边 | `--col-bg` 5.5% + `--col-border` |

## 未完成 / 待确认

- 本轮 Playwright MCP 仍不可用（浏览器工具未暴露），未能真实截图；请刷新测试 @67 对照截图确认颜色。
- 测试入口：`https://script.google.com/a/macros/yamibuy.com/s/AKfycbxedk4Dl0KtwjfggtngjBr1E7lhkPPLC6-cpOYitJoMGZID91yxJtu8vuk_olkuAiKV-A/exec?v=67`
- Gemini MCP（`ask-gemini`）两次调用均因 agy 后端异常报错，未能产出 Gemini 提示词；如仍需 Gemini 给出多 UI 提示词，可改用 Gemini 网页版或其他方式。
