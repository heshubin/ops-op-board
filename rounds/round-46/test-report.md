# Round 46 测试报告

## 单元测试与静态检查

执行：`node rounds\round-46\scripts\test_date_click_css.js`

结果：5 项 `PASS`，`ALL PASS`：

1. 日期输入框设为相对定位且整块可点击光标。
2. 日历图标热区铺满输入框并保留图标显示（`position: absolute; inset: 0; width: 100%; height: 100%; margin: 0; padding: 0; cursor: pointer; background-repeat: no-repeat; background-position: right center`，且无 `opacity: 0`）。
3. 不再使用跨域 iframe 会被拦截的 `showPicker`（全 `src/` 无 `.showPicker(` 调用，`index.html` 无 `js_date_click` 引用）。
4. 禁用输入框仍保持不可点击规则。
5. 样式文件行数在 800 行限制内。

## 测试环境部署与备份

- 测试项目推送后创建 **v131**，固定测试部署 ID 更新到 **@131**；`clasp deployments` 确认测试部署 @131、正式仍 @12；clone 线上与本地一致（仅多 `.clasp.json`）。
- 测试前备份：
  - 测试副本：`10x53N7ko_RyUbwE7q2iw-josv_3I2oOH6njk92qN4rA`（R46 备份 测试副本 2026-12-31）
  - 测试辅助表格：`1F08RfkuK-0fW0sq2dEU5ZZebg4-qmzuJ-JgvNRTfGXo`（R46 备份 测试辅助表格 2026-12-31）
- 本轮为纯前端样式改动，验证全程只读，未新建、修改或删除任何测试行，未改动配置页。

## 浏览器实测（测试部署 @131）

在 GAS 跨域 iframe 内验证：

1. 线上 v131 页面 CSS 含 `background-position: right center`，无旧版 `js_date_click`。
2. 临时插入 `position: fixed` 的日期输入框（不在任何表单内）：点击输入框中心后按 `ArrowRight` + `Enter`，值由 `2026-12-15` 变为 `2026-12-16`，证明原生选择器确实展开；对照禁用图标热区的输入框同样操作值不变。临时输入框随后已移除。
3. 需求详情抽屉 5 个日期框（确认截止 / 计划开始 / 预计发布 + `sched-start/sched-end`）均为 `position: relative; cursor: pointer`，日历图标在右侧且不压文字；排期明细窄框起止日期同样正常。
4. 新增需求表单 3 个日期框（确认截止 / 计划开始 / 预计发布）均生效；截图后点击「取消」关闭，未保存。
5. 工作日历弹窗起止日期 2 个日期框生效（开始日期 `2026-12-31`、结束日期空）；截图后点击「取消」关闭，未保存。
6. 时间轴工具栏跳转日期输入框生效；归档行（Closed OP 编号 849 / 第 490 行）的完成日期输入框生效。
7. 未铺满热区的对照实验、图标位置修正前后截图已逐张查看；最终 v131 截图确认右侧图标正常、无文字遮挡。
8. 浏览器控制台最终 0 error（1 条既有 warning）。

截图（本地留档，不入库，均已逐张查看）：

- `C:\Users\Willi\rounds\round-46\r46-v131-drawer-dates.png`
- `C:\Users\Willi\rounds\round-46\r46-v131-schedule.png`
- `C:\Users\Willi\rounds\round-46\r46-v131-addform.png`
- `C:\Users\Willi\rounds\round-46\r46-v131-calendar.png`
- `C:\Users\Willi\rounds\round-46\r46-v131-timeline.png`
- `C:\Users\Willi\rounds\round-46\r46-v131-archived.png`

## 数据一致性核对

测后通过 Google Sheets 只读读取与 R46 备份比对：

- 测试副本：`OP List!A105:E112` 最后有效行 111（编号 6652）；`Closed OP!A485:E492` 最后有效行 490（编号 849）。
- 测试辅助表格：`配置!A1:J13` 与备份逐值一致（William 管理员、编号计数器 6652、开机欢迎动画=开启）；`变更日志!A444:F452` 最后有效行 448。
- 本轮未写任何测试行，无测试数据需要清理；未保存或清空例会基线，未触发发邮件。
