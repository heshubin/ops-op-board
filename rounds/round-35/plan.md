# Round 35 计划：点击动作随机多组 + 修复连点停末帧

- 日期：2026-12-21；测试部署 @114→@116；正式未推（仍 v9 @9）
- 主人反馈：点击右上角小米只有**第一次**跳跃旋转动画好；后续点击 ① 没有生动的跳跃 ② 没有形象肢体动作 ③ 没有按之前说的每次点击随机几组动画。
- 约束沿用：只做展示层，不影响主功能；全部内联零外链；空闲 0 动画；尊重 `prefers-reduced-motion`；只测测试环境。

## 根因（已复现确认）

- 旧实现 `.hdr-jump .strip-anim { animation: mascot-strip-12 1.25s linear 1 both; animation-play-state: paused }`，动画名常驻、只切 `is-jump` 改 play-state。
- 第一次播完后动画进入 `finished@1250`（停在末帧挥手）；移除类只是暂停，`currentTime` 不回 0；第二次加类重新 running 但已结束 → 帧条不动（实测第二次点击 `mascot-strip-12:finished@1250`、strip 恒为 `-426.766px`）。
- 于是只有 CSS 的 hop/shadow 小动，人物停在第 12 帧站立 → 看着「没跳、没肢体动作」。`.hdr-wave .strip-anim` 同款隐患（`mascot-strip-6:paused@800`）。

## 方案

1. **修复重播**：CSS 帧动画只挂在状态类上（`.is-wave .hdr-wave .strip-anim` / `.is-run .hdr-run .strip-anim`），类移除即销毁动画、再加类从第 1 帧重播；挥手二次播放一并修复。
2. **点击动作改为 JS rAF 驱动的动作组**（新文件 `src/js_mascot_act.html`）：
   - 4 组 12 帧 3D 帧动画：A `spin` 跳跃转体（沿用 `--mascot-jump`）；B `double-bounce` 开心双蹦（Gemini 新生成 `--mascot-act-b`）；C `backflip` 后空翻比 V（`--mascot-act-c`）；D `peekaboo` 惊吓→捂脸偷看→比心→挥手（`--mascot-act-d`）；
   - 每次点击随机抽一组，且不与上一组连续重复；连点立即打断并重播；
   - 每组带自己的帧时长表 `framesMs`（逐帧变速）与姿态关键点 `keys`（位移 y / 挤压拉伸 / 旋转 / 阴影缩放与透明度，平滑插值），一起同步到 `.hdr-act` 与地面阴影；
   - 播放结束清内联样式、移除 `is-act`、恢复眨眼；空闲 `raf=0/任务空/0 running animations`；减弱动效直接跳过、点击无效。
3. **页头不裁切**：因页头高约 50px、小米 44px，动作基准下移 `MASCOT_ACT_BASE_Y=1.2px` 并收敛上跳幅度；实测 1038 宽下 4 组逐 20ms 采样 `minTop 0.4~1.6 ≥ 0`、`maxBottom ≤ 49.1`（页头底 52/80.4）。
4. **素材**：与 Gemini 会话 `9d57929916836c9f` 生成 3 张 12 帧单行绿幕雪碧图；连通域切帧（每帧 12 个独立连通域）、去绿溢色，内联为 `--mascot-act-b/c/d`（高度 108/112/110，WebP q62）。
