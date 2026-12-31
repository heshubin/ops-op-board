# Round 49 实现记录

## 改动文件

- `src/js_api.html`
  - `FORM_MODAL` 增加 `returnFocus` / `downOnMask`；新增 `CONFIRM_MODAL` 跟踪确认框取消回调与焦点。
  - 新增 `modalFocusable_()`、`restoreModalFocus_()`：弹窗关闭后把焦点还给打开它的元素（还有弹层开着时不抢焦点）。
  - `openFormModal()`：打开时记录触发焦点；打开后如果弹窗内的输入框没有接走焦点，则 `setTimeout 0` 把焦点放到 `.form-box` 容器（`tabindex="-1"`），键盘和 Esc 立刻可用；`closeFormModal()` 清状态并归还焦点。
  - 新增 `dismissDialog()`：Esc 时确认框优先、其次表单弹层，返回是否消费了本次 Esc。
  - `confirmModal()`：打开时聚焦「取消」；新增 `close()` 防重复 resolve 并清理回调；Esc / 蒙版关闭都 `resolve(false)`，点「确定」仍 `resolve(true)`；关闭后归还焦点。
  - 新增 `bindModalDismiss_()`（脚本加载时绑定一次）：`mousedown` 记录按下是否在蒙版本身，`click` 同时要求 `event.target === mask` 与 `document.elementFromPoint(...) === mask`，确保从弹窗内拖选文字到蒙版上松手不会误关、从蒙版按下拖进弹窗松手也不会误关；点击弹窗内部不关闭。
- `src/js_card.html`
  - Esc 的 `closeTopLayer()` 先调用 `dismissDialog()`，确认框/表单弹层开着时只消费这一层并记录 `ESC_STATE.layerClosedAt`；不会一次 Esc 连带关掉底层抽屉/小卡片。原有 `dialogOpen()` 安全兜底保留；注释同步。
- `src/js_header_mark.html`
  - `closeFloatingPops()` 增加关闭铃铛面板 `#bell-panel`，Esc 也能收掉铃铛弹层。
- `src/css_main.html`
  - `.modal-mask`：背景透明度 .35→.38、`backdrop-filter: blur(2px)`、`overscroll-behavior: contain`、淡入动画 `ob-modal-mask-in .16s`。
  - `.modal-box, .form-box`：轻度上移 + 缩放进场 `ob-modal-box-in .16s cubic-bezier(.2,.8,.2,1)`；`prefers-reduced-motion: reduce` 下明确 `animation: none`。
  - 焦点环规则补上 `.form-box:focus-visible, .modal-box:focus-visible` 不显示外框。

## 关键设计

- 只改前端交互层，不改各弹窗业务逻辑、保存流程、后端与表格。
- 点击蒙版关闭复用两个通用层（`#form-modal`、`#modal`），设置、新增需求、日历、修改延期、负载明细、重新打开与所有确认框自动生效。
- 信息栏抽屉没有灰色蒙版且时间轴会为它让位，不加遮罩；抽屉延续原有 Esc / 关闭按钮 / 未保存确认。
- 不加「关闭二次确认」和请求锁，保持各弹窗原有取消/关闭语义。

## 发布

- 推送前克隆测试项目与本地对比：仅 `js_api.html`、`js_card.html`、`js_header_mark.html`、`css_main.html` 4 个文件差异。
- 测试项目 `clasp push --force`（终端显示 up to date，但重新克隆确认 4 个文件均已上传）→ `clasp version "v134: modal friendly dismiss and animation"` → `clasp deploy -i <测试部署> -V 134` → `clasp deployments` 确认测试部署 **@134**。
- 正式项目与正式表均未触碰。
