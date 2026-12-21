# Round 35 测试报告（测试部署 @116）

- 日期：2026-12-21；环境：测试部署 `.../exec?v=114→v116`（测试副本只读，未写表格）；Playwright MCP 新会话视口 1038×746、DPR 2。
- 截图原始文件 `C:\Users\Willi\rounds\round-35\shots\`，拼图 `C:\Users\Willi\rounds\round-35\sheets\acts4x5.png`（4 组 × 5 个代表时刻，已 Read 查看）。

## 1. 连点修复 + 随机动作（v114 实测 8 连点）

- 4 组配置读取正常：`spin 12帧/1250ms/38.8×44`、`double-bounce 12帧/1600ms/41.2×44`、`backflip 12帧/1560ms/41.3×44`、`peekaboo 12帧/1900ms/43.2×44`。
- 8 次点击（间隔 = 该组时长 + 190ms）：
  - 顺序：`backflip, double-bounce, peekaboo, double-bounce, backflip, spin, backflip, peekaboo` → 4 组都出现、**无连续重复**；
  - 每次点击 320ms 后均 `cls=is-act`、`.hdr-act` 尺寸/背景正确、`strip` 在推进（-16.667% / -25%）、`fig` 有位移+挤压+旋转、阴影同步缩放/变淡；
  - 每次结束：类名干净、`raf=0`、`tasks=""`、`animCount=0`、阴影与 figure 内联样式清除。
- 快速连点打断：第 1 次点击 300ms 时 `spin @-25%`；立即第 2 次点击 80ms 后 `backflip`、`strip=translateX(0%)`、`active=true`、`cls=is-act` → 打断并从头重播成功。
- 挥手重播：连续调用 `mascotPlayWave_()` 两次，330ms 时两次 `strip` 均为 `matrix(1,0,0,1,-104,0)`（第 3 帧附近，非末帧 -249.6）→ 二次挥手也正常。

## 2. 四组动作视觉（v116 逐帧冻结截图 `acts4x5.png`）

- A `spin`（130/310/600/1050/1160ms）：蓄力下蹲 → 蹬地举臂 → 背面转体（围巾/后脑勺可见）→ 落地缓冲 → 起身挥手。
- B `double-bounce`（160/380/500/850/1100ms）：下蹲 → 第一跳举双臂 → 腾空张开 → 第二跳更高 → 落地挥手。
- C `backflip`（180/410/650/1000/1200ms）：站立 → 蹬地起跳 → **倒立/团身翻转** → 落地缓冲 → 起身比 V。
- D `peekaboo`（160/300/520/1180/1500ms）：站立 → 受惊跳起双手举高 → 双手捂脸 → 双手举过头顶比心 → 开心挥手。
- 全部为 12 帧真实肢体动作，人物待在页头「管理员」与「更新于」之间，不遮挡文字。

## 3. 页头不裁切（v116 逐 20ms 全时序采样）

- 页头 `.topbar` 底 80.4（1440 宽下 52），小米静止 2..46（1440：4..48）。
- `minTop`：spin `1.4`、double-bounce `1.0`、backflip `0.4`、peekaboo `1.6`（均 ≥ 0）；`maxBottom`：47.5 / 48.0 / 48.4 / 49.1（均在页头内）。
- v115 首次采样 backflip 在 -2.5° 倾斜时 `minTop=-0.8`、double-bounce `-0.2` → 调整：收敛上跳幅度（峰值约 -1.6px）+ 增加 `MASCOT_ACT_BASE_Y=1.2`，v116 复测全部转正。

## 4. 回归（v116）

- 连续随机 3 次自然点击（不冻结）：`spin / double-bounce / peekaboo`，均 `is-act`、strip 推进；结束 `cls` 干净、`raf=0`、`tasks=""`、`animCount=0`。
- 减弱动效（`reducedMotion: reduce` + reload）：`played=true/active=false`、无 `.top-welcome`、`.hdr-act/.hdr-wave/.hdr-run` 均 `display:none`、点击小米 `MASCOT_ACT.active=false`、`idle opacity=1`、`raf=0/tasks=[]`。
- 自然加载（不冻结）：欢迎播完 `landed=true`、DOM 清理、`is-welcome` 移除、`cls` 干净、`raf=0/tasks=[]/animCount=0`、`groups=4`、`--mascot-act-b/c/d` 已注入、`updated=更新于 22:58`；Console `0 errors / 1 warnings`（既有）。
- 静态检查：`checked 78 bad 0`、`index include count: 43`。
- 发布：v114 → v115 → v116，测试部署 `@116`；正式未推（v9 @9）；未新建部署、未动「PD 看板 应用」。
