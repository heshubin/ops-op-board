# Round 37 审查（页面滚动条悬浮化）

- 日期：2026-12-22；测试部署 @118；**正式未推（仍 v9 @9）**
- 结论：通过（测试环境）。右侧原生滚动条不再占布局宽度，四个 Tab（含可滚/不可滚）切换时主体宽度严格一致；悬浮滑块可发现、可拖拽、空闲自动隐藏、不挡点击，减弱动效与内部滚动容器无退化。

## 对照主人诉求

- 「滚动条不占用空间」→ 隐藏原生 `html` 纵向滚动条（`::-webkit-scrollbar width:0`，Firefox 用 `scrollbar-width:none` 回退），实测 `innerWidth - clientWidth = 0`。
- 「四个 Tab 切换时界面宽度不变」→ 实测 1536 宽、1280 宽两组视口，4 个 Tab 的 `main/body/topbar/clientWidth` 完全一致（含可滚的时间轴/状态/风险与不可滚的例会）。
- 可用性补偿：右侧 6px 悬浮细滑块，滚动或鼠标靠近右边缘时淡入、1.1s 后淡出；支持拖拽；隐藏时 `pointer-events:none` 不挡内容；滚轮/键盘/触控沿用原生。

## 风险与取舍

- 隐藏原生滚动条后，桌面端少了常驻的滚动位置提示；我们用「滚动即出现 + 右边缘悬停出现 + 可拖拽」补偿。若主人希望滑块常驻显示，只需把 CSS `.ob-scrollbar { opacity: 1 }`（或去掉自动隐藏），一行开关。
- 自定义滑块只接管 window 纵向滚动；抽屉/卡片/弹层等内部滚动容器继续用原生滚动条（`.meeting-grid .card` 仍为 thin）。
- 拖拽换算按 `scrollHeight` 计算，内容异步加载后下一次滚动/悬停会重新取 `metrics()`，不会用旧高度；若在页面上对内容区做缩放/变换导致 `scrollHeight` 变化，也会在下一次滚动刷新。
- 兼容性：Chromium/Edge/Safari 走 `::-webkit-scrollbar` 分支；Firefox 走 `scrollbar-width` 分支且 `body, body *` 恢复内部容器；老浏览器不支持 `@supports selector()` 时按不支持处理（退到 Firefox 分支），不会报错。
- 正式环境仍 v9 @9；本轮 commit 未 push，等待主人确认。
