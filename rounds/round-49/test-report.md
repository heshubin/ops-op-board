# Round 49 测试记录

## 环境

- 测试部署：`https://script.google.com/a/macros/yamibuy.com/s/AKfycbxedk4Dl0KtwjfggtngjBr1E7lhkPPLC6-cpOYitJoMGZID91yxJtu8vuk_olkuAiKV-A/exec?v=134`（测试部署 @134）。
- 数据源：测试副本 `/ 测试辅助表格`；本轮只打开弹窗/信息栏并取消，没有点击任何保存、提交、确定业务操作，未写表格，未新增测试行。
- 浏览器：Playwright 连接实际 GAS 页面 `/blank` iframe，`OB.data.items` 15 条；全程未登录或访问生产地址。
- 静态检查：临时 node 检查 `js_api.html`、`js_card.html`、`js_header_mark.html` 的 `<script>` 语法通过；`css_main.html` 花括号配对通过；修改文件行数 `js_api.html 346`、`js_card.html 200`、`js_header_mark.html 392`、`css_main.html 660`，均 ≤800 行。

## 交互验证（共 20 项全部 PASS）

### 第一批：设置弹窗基础交互（5 项）

| 项 | 结果 | 说明 |
|---|---|---|
| 设置弹窗打开与进场 | PASS | 点击「管理 → 设置」，`#form-modal` 显示，`.set-box` 存在；焦点在表单容器内；蒙版动画 `ob-modal-mask-in`、卡片动画 `ob-modal-box-in`；背景 `rgba(15,23,42,0.38)` |
| 点击弹窗内部 | PASS | 点击设置标题不关闭弹窗 |
| 弹窗内拖到蒙版松手 | PASS | 从弹窗标题按下拖到灰色蒙版松手，弹窗保持打开（不误关） |
| 蒙版按下拖到弹窗松手 | PASS | 从蒙版按下拖进弹窗松手，弹窗保持打开（不误关） |
| 点击灰色蒙版 | PASS | 点击蒙版空白处关闭并清空弹窗 HTML |

### 第二批：确认框、分层、焦点、其他弹层与减弱动效（15 项）

| 项 | 结果 | 说明 |
|---|---|---|
| 确认框打开焦点 | PASS | 焦点落在「取消」按钮 `#modal-cancel` |
| 确认框 Esc 只关自己 | PASS | 信息栏 + 设置弹窗 + 确认框三层叠加时按 Esc：确认框关闭并返回 `false`（取消），设置弹窗与信息栏仍开着 |
| 再按 Esc 只关表单弹层 | PASS | 设置弹窗关闭，信息栏仍开着 |
| 再按 Esc 关信息栏 | PASS | 第三次 Esc 才关闭信息栏 |
| 确认框点蒙版取消 | PASS | 点蒙版空白返回 `false` 并隐藏 |
| 确认框点确定 | PASS | 点「确定」仍返回 `true`（原有行为不变） |
| 新增需求点蒙版关闭并归还焦点 | PASS | 真实点击 `.hdr-add` 打开，点蒙版关闭后 `document.activeElement` 回到 `.hdr-add` |
| 新增需求按 Esc 关闭并归还焦点 | PASS | 按 Esc 关闭后焦点同样回到 `.hdr-add` |
| 工作日历弹窗点蒙版 | PASS | 共用表单弹层，点蒙版关闭 |
| 修改延期弹窗点蒙版 | PASS | 共用表单弹层，点蒙版关闭 |
| 铃铛面板 Esc | PASS | 点铃铛打开后按 Esc 关闭 `#bell-panel` |
| 减弱动效偏好 | PASS | `prefers-reduced-motion: reduce` 下蒙版和卡片 `animationName: none`、`opacity: 1`，打开即可见 |
| 减弱动效下蒙版关闭 | PASS | 仍可点击蒙版关闭 |
| 看板状态干净 | PASS | 结束时 `#form-modal`、`#modal`、`#drawer` 均隐藏，`OB.data.items` 仍 15 条 |
| 控制台错误 | PASS | 0 error（无 pageerror / console error） |

## 截图走查（逐张 Read 打开查看）

1. `C:\Users\Willi\AppData\Local\Temp\r47-shots\r49-settings-debug.png`：首次截图时动画尚未推进，确认是动画初始 opacity 0（后以 `waitForFunction` 等动画完成再截）；不作为视觉验收。
2. `C:\Users\Willi\AppData\Local\Temp\r47-shots\r49-settings-open2.png`：设置弹窗居中显示、灰色蒙版带轻模糊、底部「关闭 / 保存」布局正常（已查看）。
3. `C:\Users\Willi\AppData\Local\Temp\r47-shots\r49-confirm.png`：确认框居中、蒙版柔化、取消/确定按钮清晰（已查看）。

## 数据与清理

- 本轮未调用任何保存/提交接口，未创建测试行，无测试数据需要清理；只读打开设置时发出的读取请求不写表。
- 测试结束页面仍为 15 条需求、所有弹层隐藏、控制台 0 error。
- 正式项目、正式表、正式辅助表格未访问、未写入；未触发邮件、未动例会基线。
