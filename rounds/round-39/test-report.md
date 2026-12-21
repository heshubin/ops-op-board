# Round 39 测试报告（测试部署 @121）

- 日期：2026-12-22；环境：测试部署 `.../exec?v=121`（只读页面，不改任何表格/数据）
- 截图已逐张查看：`C:\Users\Willi\rounds\round-39\shots\r39-montage.png`（1536 宽 8 个时刻放大 2 倍拼图）、`r39c-T1980.png`（峰值全幅）、`r39d-1038.png`（1038 宽冻结帧）。

## 1. 冻结逐帧（1536×825，冻结法：`mascotSleep_('welcome'); MASCOT_WELCOME.start=100000; mascotWelcomeFrame_(100000+T)`）

| T(ms) | opacity | transform 关键值 | filter | 气泡矩形 (l,t,r,b) | 与控件重叠 |
|---|---|---|---|---|---|
| 1400 | 0 | — | — | 939,81,1063,135 | 无 |
| 1600 | 0.592 | translate(-7.7,10.6) rotate(-1.95°) scale(.959) | blur(4.93px) | 933,91,1053,147 | 无 |
| 1750 | 1 | translate(-2.2,5.1) rotate(-0.83°) scale(1.028) | blur(2.48px) | 935,84,1063,141 | 无 |
| 1980 | 1 | translate(5.5,-1.1) rotate(0.44°) scale(1) | — | 944,79,1069,134 | 无 |
| 2200 | 1 | translate(9.4,-3.2) rotate(0.5°) scale(1) | — | 948,77,1073,132 | 无 |
| 2450 | 0.976 | translate(13.6,-6.2) rotate(0.47°) scale(1.001) | blur(0.12px) | 952,74,1077,129 | 无 |
| 2600 | 0.69 | translate(16.4,-10.1) rotate(0.72°) scale(1.015) | blur(1.55px) | 954,70,1081,126 | 无 |
| 2750 | 0.284 | translate(18.8,-14.5) rotate(1.08°) scale(1.036) | blur(3.58px) | 955,64,1085,122 | 无 |
| 2900 | 0.016 | translate(19.9,-17.2) rotate(1.25°) scale(1.049) | blur(4.92px) | 956,61,1087,120 | 无 |
| 2990 | 0 | translate(20,-17.3) rotate(1.18°) scale(1.05) | blur(5px) | 956,60,1087,120 | 无 |

- 光点：T≤2200 为 0；2450 → 0.27、2600 → 0.87、2750 → 0.85、2900 → 0.22、2990 → 0（与 `sin(πp)` 消散节奏一致）。
- 拼图确认：1600/1750 从模糊 + 偏下小尺寸凝出；1980/2200 清晰悬停，光尾贴着气泡上方划过（气泡顶 79 对应轨迹点 y≈73，下方 8px 留白）；2450 起变模糊、上浮放大，光点落在气泡下方；2750 只剩虚影与光点；2990 完全消失。无对话框尖角，光晕柔和。
- `hitR=0`（对 `.tab / #filterbar label/select/switch` 逐元素求交均无重叠）：1536 下筛选控件最右 ≈841，气泡在 933–1087 的留白天空区。

## 2. 窄屏

- 1100×825：`bandH=175`、`barBottom≈80`；冻结 T=1980 时气泡 `857..991 × 93..148`（在视口内，距右边 109px），与控件无重叠。
- 1038×746：`bandH=175`；冻结 T=2200 时气泡 `866..990 × 91..146`（`r39d-1038.png` 可见：在「只看 Adhoc」右侧空白区、轨迹下方，清晰不挡控件，距右边 48px）。
- 1400 宽：`bandH=147`，`barBottom=52`，仍在同一留白区（同公式计算）。

## 3. 自然播放 / 减弱动效 / 回归

- 自然播放（1536，等 3.95s）：`active=false、landed=true、.top-welcome=false、.top-greeting=false、raf=0、tasks=[]`；页头小米正常触发 `is-wave`；无残留 DOM 与任务。
- 减弱动效（`reducedMotion: reduce` 重载等 2.2s）：`played=true、active=false、.top-welcome=false` → 欢迎整体跳过。
- Console：`0 errors / 1 warning`（既有）。主功能未改，静态检查 `checked 80 bad 0`、`index include count: 44`；`clasp deploy ... -V 121` 成功。
- 未写任何表格，未触发生成物/邮件/基线。
