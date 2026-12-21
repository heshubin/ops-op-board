# Round 40 实现记录

## 1. 时间线（由 `WELCOME_TIME` 推导，避免与飞行时间漂移）

```js
const WELCOME_GREET_TIME = {
  inStart: WELCOME_TIME.rightStart + 120, inDur: 460,            // 1780 → 2240 凝成
  outStart: WELCOME_TIME.rightStart + WELCOME_TIME.rightDur - 160, // 2680
  outDur: WELCOME_TIME.endAt - (WELCOME_TIME.rightStart + WELCOME_TIME.rightDur - 160), // 400 → 3080
  trailAt: 0.56, driftX: 18, riseY: -8, blurIn: 6, blurOut: 5,
  subDelay: 130, lineRise: 5, subRise: 6
};
```

- 右飞 1660→2840，小米约 2275 经过轨迹参数 0.56 处（`easeInOut` 反推），光云 2240 凝成，正好被小米从上方滑过。
- 落位 2840 时 `pout≈0.4`，文字 op≈0.5 仍在可辨范围；随后与页头回弹/挥手同步淡出，3080 完全消失。

## 2. 定位

```js
const anchor = mascotCubic_(geo.pT, geo.r1, geo.r2, geo.p3, WELCOME_GREET_TIME.trailAt);
const safeLeft = mascotWelcomeSafeRight_(geo) + 16;
let left = Math.max(anchor.x - bw * 0.5, safeLeft);
if (left + bw > geo.vw - 16) { left = Math.max(16, geo.vw - bw - 16); }
const top = Math.max(geo.barBottom + 4, Math.min(anchor.y + 10, geo.bandH - bh - 8));
```

- 1536：anchor=(940,77)，气泡落位 877..1003（宽 126，经 transform 后峰值 884–1011 × 80–137），在主轨迹 335→1331 中段下方，轨迹在气泡上方约 7px 处滑过。
- 1100/1038：safeRight=841，气泡 864–991 × 100–157，位于筛选器右侧留白，不遮控件。

## 3. 观感细节

- 入场：`y=15*(1-sIn)`、`x=-9*(1-sIn)`、`scale .7→1`（`easeOutBack` 轻回弹）、`rot -2.2°→0`、`blur 6→0`、`op ⊆ smooth(pin*1.9)`。
- 层次：`hiIn = smooth(min(1, pin*1.5))`；`subIn = smooth((t - inStart - 130)/460)`，主句先亮，副句延后约 130ms 轻升 6px 跟上。
- 悬停：`driftX=18`、`riseY=-8` 随寿命平滑漂移，`bob=sin(…/310)*1.2` 微起伏，`rot ±0.45°` 轻晃。
- 消散：`scale →1.045`、`y -10`、`x +5`、`blur →5`，3 个 `.greet-wisp` 以 `sin(π·pout)` 亮起并 `translate3d(dx,dy)` 向上轻扬（dy=-13/-19/-11）。
- CSS：暖白渐变底 `linear-gradient(180deg, rgba(255,255,255,.9), rgba(255,251,245,.78))`、暖色柔光阴影、`::before` 光晕扩大到 `-30/-20/-18`、`blur(6px)`；`hi/sub` 加 `will-change`。

## 4. 修改文件

- `src/js_mascot_welcome.html`（头部注释、常量、DOM 引用、布局、`mascotWelcomeBubble_`）
- `src/css_mascot_3d.html`（`.top-greeting` 及其光晕/文字层）
- 未改任何其他源码。

## 5. 发布

- 线上克隆对比：仅 `css_mascot_3d.html`、`js_mascot_welcome.html` 2 个文件与线上有差异。
- `clasp push --force` → `clasp version "v122: 欢迎问候光云贴合主飞行轨迹并与落位同步消散"` → `clasp deploy -i AKfycbx... -V 122` → 测试部署 @122。
- 静态检查：`checked 80 bad 0`、`index include count: 44`。
