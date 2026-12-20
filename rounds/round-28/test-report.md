# Round 28 测试报告（标题精修 + 克制的动效与大米小米吉祥物）

- 日期：2026-12-20
- 测试版本：**v90**（测试部署 @90，`?v=90`）；中间版本 v88（首版）、v90（修正兜底与骨架重播）；**正式已发布 v9 @9**
- 测试入口：`https://script.google.com/a/macros/yamibuy.com/s/AKfycbxedk4Dl0KtwjfggtngjBr1E7lhkPPLC6-cpOYitJoMGZID91yxJtu8vuk_olkuAiKV-A/exec?v=90`
- 数据安全：全程只读，页面用刷新（读表）与 iframe 内 DOM/函数模拟验证样式与交互，**未写测试副本、未写正式表**；测后已复原 toast/骨架/临时节点。

## 1440×900 实测（v90）

| 项 | 结果 |
|---|---|
| 页头标题 lockup | `#hdr-title` textContent 仍为「Ops × Tech 看板」；HTML 拆成 `Ops <span.title-cross>×</span> Tech<span.title-suffix> 看板</span>`；字体 15px/700/`rgb(17,24,39)`，× 为品牌红 `rgb(230,0,18)`，看板 12.5px；页头高度 52px，无换行溢出 |
| 环境胶囊 | 文案前出现 `.hdr-region` CN 小标签，其余「今天 12/20 (日) · 周期 12/22–1/16」不变 |
| 值班小米 | `#hdr-mascot` 伪元素加载内联 WebP（`url("data:image/webp;base64,Uk…")`），空闲动画 `ob-mascot-idle`（12s 周期偶尔歪头）；悬停提示 `小米值班中 · 更新于 04:13` |
| Tab 底线 | `.tabs-ink` 位置/宽度与激活标签吻合（x=24 / w=101）；切到状态看板再切回时间轴，中间宽度在过渡、最终对齐；1100 宽 resize 后仍对齐 |
| 视图切换 | 切到状态看板 30ms 时 `view is-enter-right` + `ob-view-in-right`；切回时间轴 `is-enter-left` + `ob-view-in-left`；等待后 class 回落 `view`（无残留 transform）；减弱动效分支直接不挂类 |
| 静默刷新（只读） | 点「刷新」：`body.is-syncing`、更新于变「正在更新…」、刷新按钮 `is-spinning`、小米 `ob-mascot-bob`、提示「小米正在同步最新数据…」；约 6.4s 请求完成后 `body.is-sync-done`、更新于显示新时间、`.updated::before` 有 6px 绿点 `rgb(16,185,129)`（2.4s 后随类名移除）；单次手动刷新时偶发 2 条 GAS 回调资源 `ERR_NAME_NOT_RESOLVED`（测试环境网络，非脚本异常） |
| 冷启动骨架（模拟 showSkeleton） | 骨架显示 `view is-skeleton`；加载卡含 `.sk-mascot`（3D 大米推车 WebP，`ob-dami-push`）、`.sk-text` 第一段「大米正在装载排期数据…」、`.sk-progress-bar`（`ob-sk-progress`）；约 1.8s 后自动切第二段「正在核算周产能与风险项…」；收起后文案复位第一段、类名恢复；再次显示能重播进度条并重新切第二段 |
| 完成轻庆祝（调用真实 showToast 函数） | 文案：第 1 项「OP-41460 已完成 · 漂亮，又落袋一项」、第 2 项「OP-41462 已完成并归档 · 稳步推进中」、第 3/4 项「…已完成 · 今日第 3/4 项收官」；15 秒内连续完成彩屑 12→6 粒；`obBecameDone('5.测试中','6.已完成')=true`，`('6.已完成','6.已完成')=false`，`('4.开发中','7.已取消')=false`；toast class `toast is-celebrating`、举旗小米 WebP + `ob-cheer`、彩屑 `ob-confetti`（dx/dur/颜色变量生效）、z-index 50、1.4s 后节点清理 |
| 空状态 / 风险全清 | `.tl-empty::before` 背景为 Dami 站立 WebP、44×44、沿用 `empty-float`；临时插入 `.risk-all-clear` 验证 `::before` 为 Dami 抱心 WebP 44×44 + `ob-hug-pop`，测后移除 |
| 功能回归 | 时间轴 bars 14；状态看板 9 列 17 卡；风险清单 12→4 张卡（正常渲染）；例会 5 张卡；四个视图切换 `hidden` 与内容正常；全新加载 Console **0 errors / 1 warning** |
| 响应式 1100×800 | `.brand-word/.brand-sep` display none、标题 14px 可见（x=66）、页头折两行 80px、`overflowX=0`、小米仍显示、Tab 底线对齐；恢复 1440×900 正常 |
| 截图（逐张已打开查看） | `C:\Users\Willi\rounds\round-28\shots\`：`v88-header-zoom.png`（新标题/CN 标签/底线）、`v88-header-right.png`（值班小米）、`v88-skeleton.png`（大米推车 + 第二段文案 + 进度条）、`v90-celebrate-zoom.png`（举旗小米 + 彩屑 + 文案）、`v90-timeline-final.png`（1440 整页 v90） |

## 正式发布 v9 @9（2026-12-20，主人确认「发布」）

- 发前对比：克隆正式项目线上源码，与 git `44ea199`（正式 v8 源码基线）**81/81 文件一致、0 差异、无正式独有文件**（预期漂移为 0）。
- `clasp -P .clasp.prod.json push -f`：回读克隆 **84 文件**，含 Round 27 的 `js_timeline` 两日条块修复 + Round 28 新增 `css_mascots.html`/`css_delight.html`/`js_delight.html`，84/84 与本地 `src/` 一致；`js_quiet` 含 `obRestartSkeletonFx`。
- `clasp -P .clasp.prod.json version "v9: ..."` → **Created version 9**。
- `clasp -P .clasp.prod.json deploy -i AKfycby28-... -V 9` → 固定正式部署更新到 **@9**；`deployments` 确认另一部署 `AKfycbx0C1F... @HEAD`（「PD 看板 应用」）未动。
- 正式入口 `?v=9` 只读验证：`#hdr-title` 文案「Ops × Tech 看板」拆分正确、`#hdr-env` 为空（无测试徽章）、值班小米 WebP 与提示「小米值班中 · 更新于 14:32」正常、Tab 底线与激活标签对齐、四个视图节点存在、Console **0 errors / 1 warning**；截图 `prod-v9.png` 已打开查看（页头/底线/小米正常）。未写正式表。

## 未做写入类实测的原因

- 拖拽到 `6.已完成`、抽屉保存改 `6.已完成` 会真实写表并归档；遵守「测试只新建 [TEST] 行、测试后清理」的成本较高，本轮展示层已通过 `obBecameDone`/`obDoneText`/`showToast(..., true)` 真实函数验证，写入主流程与提示调用点仅替换提示文案（`js_write.saveField`、`js_kanban.saveArchivedStatusCard_`、`js_drawer_save.saveDrawer/afterDrawerSaved`），失败/冲突/归档确认/关闭抽屉路径未改。正式发布前如主人要求可在测试环境用 `[TEST]` 行补跑一次全链路。
