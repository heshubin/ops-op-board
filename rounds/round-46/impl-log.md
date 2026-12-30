# Round 46 实现记录

## 改动文件

- `src/css_main.html`：在基础表单控件样式之后新增全站日期输入框规则：
  - `input[type="date"] { position: relative; cursor: pointer; }`
  - `input[type="date"]::-webkit-calendar-picker-indicator { position: absolute; inset: 0; width: 100%; height: 100%; margin: 0; padding: 0; cursor: pointer; background-repeat: no-repeat; background-position: right center; }`
- `rounds/round-46/scripts/test_date_click_css.js`：新增 Node 静态单测脚本（5 项）。

## 实现过程与方案调整

1. 排查全站日期输入框：共 6 类原生 `input[type="date"]`——需求详情 / 归档信息栏（`fieldInput`）、新增需求表单 3 个日期、排期明细 `sched-start/sched-end`、工作日历弹窗起止日期、时间轴跳转日期；动态创建的日期框同样走全局样式。
2. 初版（测试 v129）采用 `document` 点击委托 + `input.showPicker()`，在本地与静态检查上无问题，但真实测试环境点击任何日期框都失败：GAS 页面运行在跨域 iframe，调用抛出 `SecurityError: Failed to execute 'showPicker' on 'HTMLInputElement': showPicker() called from cross-origin iframe.`。因此删除 `src/js_date_click.html`、恢复 `src/index.html` 的 include，不再使用 JS 方案。
3. 改为纯 CSS（测试 v130）：把 `::-webkit-calendar-picker-indicator` 绝对定位铺满整个输入框，点击任意位置实际点到原生日历图标热区，由浏览器原生打开选择器，不受跨域 iframe 限制。
4. 视觉修正（测试 v131）：铺满宽度后图标背景跑到左侧并压在日期文字上，补 `background-repeat: no-repeat; background-position: right center;` 使图标仍显示在右侧且不遮挡文字。最终版本为 v131。

## 行为约定

- 所有日期输入框（含后续动态创建的）点击输入框任意位置即可展开原生日期选择器，右侧日历图标仍保留显示。
- 禁用状态沿用现有 `input:disabled { pointer-events: none; cursor: not-allowed; }`，不响应点击。
- 不修改任何后端接口、权限、数据读写与表单提交逻辑；不引入外链或脚本。
- 不需要新增 OAuth 权限。

## 文件规模与语法

- 本轮只修改 `src/css_main.html`，小范围增量，文件行数在 800 行限制内；新增样式已写中文说明注释。
- 全部 `src/` 中无 `.showPicker(` 残留，`src/index.html` 无本轮残留改动。

## 测试部署

- `clasp push` 推送测试项目，创建 **v131**（v131: Round46 日期输入框整区域点击展开（图标保持右侧）），固定测试部署更新为 **@131**。
- 推送后 clone 线上代码与本地对比一致（仅多 `.clasp.json`）；`clasp deployments` 确认测试 @131。
- 正式项目未推送，仍为 **v12 @12**；正式表未读写。
