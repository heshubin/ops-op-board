# Round 36 计划：点击动作组按需加载（提升首屏性能）

- 日期：2026-12-21；测试部署 @117；正式未推（仍 v9 @9）
- 需求：主人要求「动作组改成按需加载，提升性能」。
- 现状问题：Round 35 把 4 组 12 帧点击动作条（A/B/C/D，共约 130KB WebP → base64 约 177KB）全部内联进 `src/css_mascots.html`，使首屏内联 CSS 从 187KB 涨到 364KB，每次打开页面都要随 HTML 下发并解析。

## 方案

1. **首屏只保留关键素材**：`css_mascots.html` 只内联 base 形象 + 眨眼 + 挥手/快跑/欢迎掉头/大米推车（187KB）；`--mascot-jump`、`--mascot-act-b/c/d` 移出首屏。
2. **服务端素材常量 + 接口**：新服务端文件 `src/MascotActAssets.js` 导出 `MASCOT_ACT_ASSETS_CSS`（4 组帧条的 CSS 变量声明串，177KB）；`WebApp.js` 新增 `apiGetMascotActs()`（`runApi_` + `requireViewer_` + `resolveSnapshotVisitor_`，只读常量、不打开表格，返回 `{ok, data: css}`）。
3. **客户端按需加载**（`js_mascot_act.html`）：
   - 脚本初始化先查 `sessionStorage`（key `ob.mascot.acts.v1`），命中则同步注入 `<style id="mascot-act-style">:root{...}</style>`，同标签页刷新/二次打开零请求；
   - 未命中则首屏稳定后空闲预取：延迟 1200ms + `requestIdleCallback(timeout 2000)`（无此 API 退回 setTimeout），调用 `callServer('apiGetMascotActs')`，成功后注入并写缓存；失败最多重试 2 次；
   - 首次点击若素材尚未到达：先播放现有 6 帧挥手过渡并立刻发起加载，素材到达后（6 秒内）自动补播一组随机动作；
   - 减弱动效（`prefers-reduced-motion`）下完全不加载、不注入（即使缓存已有也跳过），点击无动作。
4. **回归**：4 组动作随机、连点、页头不裁切、空闲 0 动画、看板时间轴正常渲染。
