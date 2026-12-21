# Round 41 测试报告（测试部署 @123）

- 日期：2026-12-22；环境：`https://script.google.com/a/macros/yamibuy.com/s/AKfycbxedk4Dl0KtwjfggtngjBr1E7lhkPPLC6-cpOYitJoMGZID91yxJtu8vuk_olkuAiKV-A/exec?v=123`（只读页面，不改表格）
- 截图已逐张查看：`r41-compare.png`（改前/改后 × idle / wave-f0 / act2-last / run-f0）、`cur-montage.png`（改后 11 状态对比）、`worst-montage.png`（4 组动作跳起最高帧）；目录 `C:\Users\Willi\rounds\round-41\shots\`

## 1. 目标与实际尺寸（44px 舞台，脚底基线 y 从上往下）

统一目标：视觉身高 **40.0px**、脚底 **y=43.4px**。

| 状态 | 改动 | 校准后视觉身高 | 校准后脚底 |
|---|---|---|---|
| idle | `translateY(1.4px) scale(.961)` | 40.00px（原 41.62） | 43.40px（原 42.81） |
| 挥手（f0/f5 静止帧） | 盒平移 -52%→-50% | 40.18px | 43.26px |
| 快跑（平均） | 盒 49×43→50.7×44.49，translate -54%→-48% | 平均 40.00px（帧间 37.4–39.6 的步态起伏保留） | 平均 43.40px |
| 点击 spin | 39.6×44.99，baseY -0.74 | f0 39.28 / f11 40.72 | 43.40px |
| 点击 double-bounce | 43.0×45.95，baseY -1.16 | f0 39.15 / f11 40.85 | 43.40px |
| 点击 backflip | 41.6×44.35，baseY -0.37 | f0 39.20 / f11 40.80 | 43.40px |
| 点击 peekaboo | 43.6×44.44，baseY -0.42 | f0 39.20 / f11 40.80 | 43.40px |

截图差分（vs 隐藏吉祥物；含 idle 的 drop-shadow 与地面阴影，仅作相对对照）：

| 状态 | 改前 (v122) bbox h / top(舞台内) | 改后 (v123) bbox h / top(舞台内) |
|---|---|---|
| idle | 44 / 1 | 43 / 3 |
| wave-f0 | 40 / 3 | 39 / 4 |
| act1-f0 | 39 / 6 | 39 / 4 |
| act1-last | 40 / 5 | 41 / 2 |
| act2-last | 40 / 5 | 41 / 2 |
| act3-last | 41 / 4 | 41 / 2 |
| act4-last | 41 / 4 | 41 / 2 |
| run-f0 | 42 / 1 | 41 / 3 |

- 改前 idle 比动作高 3–4px、比快跑高 2px，且头顶位置高出 4–5px；改后 idle 与 wave、点击末尾帧、快跑同高同落点（截图与差分一致）。
- `r41-compare.png` 逐行确认：AFTER idle 比 BEFORE idle 收小一圈、与 AFTER wave / act / run 视觉高度一致；落位点保持在同一地面线上。

## 2. 动作最高帧不裁切

`verify_r41.js` 冻结每组动作逐 10ms 扫 `.hdr-act` 矩形（`getBoundingClientRect`，含透明边距，故 box top 更保守），并对最顶时刻截图 vs 空态差分实测可见像素：

| 动作组 | box minTop（视口）/ 时刻 | 可见像素最顶 y | 结论 |
|---|---|---|---|
| spin | 0.42px @540ms | y=1 | 未裁切 |
| double-bounce | -0.91px @800ms（透明边距 + scaleY 1.06 撑大盒顶） | y=4 | 未裁切 |
| backflip | 0.12px @360ms | y=1 | 未裁切 |
| peekaboo | 1.30px @340ms | y=2 | 未裁切 |

- 各组 maxBottom 47.55–49.18，仍在 52px 页头内；`worst-montage.png` 四帧均完整可见，红条下方有留白。

## 3. 切换流程与清理

- 真实点击（`#hdr-mascot.click()`，随机抽到 double-bounce）：
  - 点击前：class `mascot-stage hdr-mascot`，`.hdr-act` 无内联样式，tasks 0；
  - 动作中（260ms）：`is-act`、`active=true`、w=43px h=45.95px、transform `translate(-50%,-50%) translateY(-0.56px) scale(1.023, 0.952)`（baseY -1.16 + 姿态 y 0.6）；
  - 动画结束 60ms 内：class 恢复 `mascot-stage hdr-mascot`，`is-act` 移除、`.hdr-act` width/height/transform 清空、active=false、tasks 0、`idle` opacity=1（返回默认不再改变尺寸）；
  - 再等 400ms：`tasks=0, raf=0`。
- 刷新同步：`setSyncing(true)` → `is-run`，run 矩形 [1305,3,1357,48]（宽 52，含左右溢出但页头内可见）；`setSyncing(false)` → 立即 `is-land`（落位回弹）→ 约 420ms `is-wave`（挥手）→ 2.6s 后 class 清空、`tasks=[]、raf=0`。
- 减弱动效（reducedMotion=reduce 重载）：`played=true, active=false`；wave/run `display:none`；idle opacity 0.97。
- 空闲状态计算样式：`.hdr-idle .mascot-art` transform `matrix(0.961, 0, 0, 0.961, 0, 1.4)`；`.hdr-run` 50.70×44.48、matrix 镜像。

## 4. 回归与其他

- Console：0 error / 2 warning（GAS iframe sandbox 既有提示，每次页面加载 1 条）。
- 静态检查：`checked 80 bad 0`、`index include count: 44`。
- 克隆对比仅 `css_mascot_3d.html`、`js_mascot_act.html` 改动；未写任何表格，未触发生成物/邮件/基线。
