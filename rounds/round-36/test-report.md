# Round 36 测试报告（测试部署 @117）

- 日期：2026-12-21；环境：测试部署 `.../exec?v=117`（测试副本只读，未写表格）；Playwright MCP 视口 1038×746、DPR 2；脚本 `rounds/round-36/scripts/verify_r36.js`。
- 素材体积：`src/css_mascots.html` 364KB → **187KB**（首屏 −177KB）；懒加载服务端素材 `MascotActAssets.js` 177KB（4 组帧条 base64）。

## 1. 首次打开（清空 sessionStorage，冷启动）

- 页面就绪（DOM 完成、脚本可用）时（重载后 1242ms）：`MASCOT_ACT.loaded=false`、`hasStyle=false`、`--mascot-act-b` 为空、`--mascot-hero` 已存在、`storeLen=0`
  → 确认 4 组点击动作条不再随首屏 HTML 下发，首屏只含 187KB 关键素材。
- 空闲预取：就绪后延迟 1.2s + `requestIdleCallback` 调用 `apiGetMascotActs`，在重载后 **4065ms** 完成：`loaded=true`、`loading=false`、`hasStyle=true`、`--mascot-act-b=url("data:image/webp;base64,...`、`sessionStorage` 写入 **181039** 字节。
- 预取完成后空闲态：`cls=mascot-stage hdr-mascot`、`raf=0`、`tasks=""`、`animCount=0`。
- 点击验证：点击小米 330ms 后 `key=backflip`、`strip=translateX(-16.667%)`、`cls=is-act` → 按需注入后 4 组动作正常播放。

## 2. 缓存命中（同标签页再次刷新）

- 重载后页面就绪时（1513ms）：`loaded=true`、`loading=false`、`hasStyle=true`、`--mascot-act-b` 已注入 → 由 `sessionStorage` 同步注入，不等 1.2s 预取、不依赖网络。
- 等待 4.7s 后：欢迎正常播完清理、`cls` 干净、`raf=0`、`tasks=""`、`animCount=0`、`loaded=true`。

## 3. 首次点击时素材未到达（兜底）

- 清空缓存重载，就绪后立刻调用 `mascotPlayAct_(0)`：
  - 立即：`loaded=false`、`pending=true`、`loading=true`、`cls=is-wave` → 先播放 6 帧挥手过渡并同步发起加载；
  - 加载完成（点击后 3411ms）：`loaded=true`、`pending=false`、`active=true`、`key=spin`、`cls=is-act`、`strip=translateX(0%)` → 自动补播一组随机动作；
  - 动作播完：`cls` 干净、`raf=0`、`tasks=""`、`animCount=0`。

## 4. 回归与减弱动效

- 减弱动效（`emulateMedia reduce`，保留 sessionStorage 缓存数据 181039 字节）：重载后 2.6s+ 检查 `loaded=false`、`loading=false`、`hasStyle=false`、`--mascot-act-b` 为空 → 既不注入缓存也不发起 RPC；点击小米 `MASCOT_ACT.active=false`；`.hdr-act display:none`；`raf=0`、`tasks=""`；看板时间轴 `.vis-item=34` 正常渲染。
- 恢复正常偏好并重载：`loaded=true`、`hasStyle=true`、4 组配置在、`cls` 干净、`raf=0`、`tasks=""`、`animCount=0`、`.vis-item=34`、`updated=更新于 23:27`（快照正常、主功能无退化）；Console `0 errors / 1 warning`（既有）。
- 静态检查：`checked 79 bad 0`、`index include count: 43`；`css_mascots.html` 中已无 `mascot-jump / mascot-act-b`。
- 发布：v117（单一版本），固定测试部署更新至 **@117**；正式未推（v9 @9）；未新建部署、未动「PD 看板 应用」。
