# Round 13 测试报告（P1 筛选条紧凑化 + P2 时间轴与状态看板）

- 日期：2026-12-19
- 测试环境：测试副本 `1Twq8bEj…` + 辅助表 `1j2wSJ…`；测试项目版本 **v65**（固定部署 @65）
- 正式环境：仍 v7 / @7（未推）
- 数据安全：本轮只改前端模板与样式（`css_*.html`、`js_*.html`、`ConstantsUi.js` 文案），未改后端写回/权限/数据接口；未打开/写入测试表或正式表。

## 1. 静态检查与部署核对

- Node 语法检查：`checked 70 bad 0`（全部 `src/*.js` 与 `src/*.html` 内嵌脚本）。
- `index.html`：`include_` 32 个完整。
- CSS 包装 `<style>` 标签与花括号平衡检查通过（`bad 0`）。
- 测试项目推送后回读 77 个文件与本地 SHA256：**changed: 0**（v65 与本地 `src/` 完全一致）。

## 2. 本轮变更核对（静态 / 代码路径）

1. **筛选条紧凑化**（`css_main.html`）：
   - `.filterbar` 无外边距、无圆角/阴影/左右卡片边框，`padding: 4px 24px`，高度约 `4+30+4+1 = 39px`，与旧版约 39px 持平（之前卡片版约 52px + 12px margin）。
   - `.filterbar label` 高度 30px；`.is-active` 用浅蓝底 + 蓝色字 + `inset` 1px 蓝边框（尺寸不变）；gap `6px 10px` 降低 1024 折行概率。
   - 最大化模式筛选条规则同步为无 margin/无阴影。
2. **时间轴**：
   - 分段控件：`.seg` 浅灰槽底；`.seg button.on` 白底 + 主操作蓝字 + `--shadow-xs`。
   - 周卡片：`.team-cell.cur` 1.5px 蓝描边（去粉红底）；新增 `.this-week` 蓝胶囊、`.team-meter` 4px 进度条（超载 `--red`）、临时投入 0 天 `.is-muted`。
   - 泳道负载：`.lane-load` 不换行；`.ld` 等宽 `flex: 1 1 0`；`weeks.length > 5` 用 `.is-dense` 8px 热力条（文字/角标隐藏，title 保留）。
   - 固定列：`.vis-panel.vis-left` `--surface-2` 底 + `--shadow-sticky` + `z-index: 3`；`.vis-label` 同底色。
   - 日期表头：`.cur-week-band { display: none }`；仅 `dateToIso(d) === OB.data.today` 的日期加 `<b>`，CSS 渲染为红圆点白字（16px）；三处 `minorLabel`（timeline / header_mark / admin_calendar）都加了 `OB.data &&` 空数据保护。
   - 今天线 `opacity: .55`。
   - 条块：`barCss` 输出 `border:1px solid/dashed 状态色; border-left:3px solid 状态色; background-color:不透明浅底`；`barTint_` 已实现且匹配 `#rrggbb`，解析失败回退 `#eef2f6`；`.bar-grey` 左 3px 灰边；`vis-range` `z-index: var(--z-bar)`；截断角标改 `‹/›` 白底细边框。
   - 已归档完成点：`.mk-done .it` 24px 胶囊 + max-width 360px 单行省略。
   - 待排期：顶部细分隔 + 计数胶囊 + 300px 网格。
3. **状态看板**：
   - 列：`--surface-2` 底 + 3px 状态色顶条 + 1px 边框；列头去掉内联彩色赋值，计数胶囊中性灰；空列 Rail 54px、虚线框、`text-orientation: mixed`；`KANBAN_RAIL_OPEN` 点击空列头切换展开（`KANBAN_COL_EMPTY_WIDE = 'minmax(200px, 1fr)'`），不随 Hover 拉宽。
   - 卡片：去 `border-left` 状态粗边；顶行左 Adhoc+OP、右 Priority+已归档；标题两行截断；空日期不渲染；人天 `.pill.days` 右下角浅灰胶囊；`pill.adhoc` 改浅红柔和底。
   - `#kanban-hint` 紧凑为 12px `--text-3`。
4. **引用与常量核对**：
   - `AD.LOAD_OVER_PCT` 定义于 `ConstantsUiAdmin.js` 并已存在于前端 `OB.ui.ADMIN`（`js_admin_load.html` 沿用旧用法）。
   - `EDGE_LEFT_SOFT` / `EDGE_RIGHT_SOFT` 已加进 `uiTexts_()`，随 boot JSON 注入 `OB.T`。
   - `append` 会跳过 `null`（js_api.html:118），卡片顶行/日期空项安全。
   - `KANBAN_RAIL_OPEN` 在 `renderKanban` 运行前完成初始化（脚本加载后）。
   - 日期高亮三处修改均增加 `OB.data &&` 保护，无数据时不会抛错。
5. **兼容性**：拖拽、保存、冲突检测、权限分支、后端接口均未改动；`barCss` 仍对 GREY 返回空串保持样式表控制；`KANBAN` 空列原有拖拽高亮（`.is-drop-target`）选择器与宽度计算继续工作。

## 3. 浏览器实测状态（未完成）

- 本轮会话中 Playwright MCP 工具不可用（`mcp_playwright_browser_*` 不在当前环境配置内），无法连接已登录的测试浏览器。
- `browser_use` 子代理用独立浏览器打开测试地址被重定向到 Google 登录页（无登录态），确认 **BLOCKED**，无法截图。
- 因此本轮**未做真实浏览器截图走查**；请主人用已登录的 Google 浏览器打开测试 @65 核对视觉，若发现间距/颜色细节问题我再快速微调。

## 4. 待确认

- 测试入口：`https://script.google.com/a/macros/yamibuy.com/s/AKfycbxedk4Dl0KtwjfggtngjBr1E7lhkPPLC6-cpOYitJoMGZID91yxJtu8vuk_olkuAiKV-A/exec?v=65`
- 重点核对：筛选条是否回到紧凑高度、时间轴条块是否实色不穿字/左侧状态条、泳道负载是否单行、周卡片蓝描边与进度条、状态看板空列竖排 Hold、卡片空日期隐藏与人天胶囊。
- 确认后：把 Round 12 + Round 13（P1 紧凑化 + P2）一起推正式环境，再按计划进入 P3。
