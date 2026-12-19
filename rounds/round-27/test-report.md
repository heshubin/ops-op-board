# Round 27 测试报告（两日窄条块也显示完整溢出标题）

- 日期：2026-12-20
- 测试版本：**v86**（测试部署 @86）；正式仍 v8 @8

## 实测（1440 测试环境，时间轴按人）

| 项 | 结果 |
|---|---|
| 两日窄条块 | 条块 `OP-41622 APP 升级，如果是强制升级，那么在任何界面，都弹窗提示强制升级`：boxW=63px，class `it role-seg nm-off out-right show-out`；外侧文字宽 170px、完整显示，位置 619–789 在面板 387–1492 内；内部 `.op` 已隐藏 |
| 一日窄条块 | 3 条 `text-off ... show-out` 均显示完整外侧文字（如 OP-41440、OP-32977、OP-41571），宽 170px，全部在面板内 |
| 无遗漏 | `nm-off` 未显示外侧文字数量 0；`text-off` 未显示外侧文字数量 0；越界数量 0；`show-out` 共 4 |
| 刷新后 | 重新加载页面 5 秒后：bars 13、outShown 4、`nmOffUnshown=0`、`textOffUnshown=0`、pageerror 0、Console 0 errors |
| 截图 | `C:\Users\Willi\rounds\round-23\shots\v86-two-day-title.png` 已打开查看：Jun Qu 两日条块 `OP-383… Problem...` 及 Luke Yang `OP-268... 周内下架生成Re…` 等均显示溢出标题，无越界 |
| 数据 | 只改前端渲染判断，未写任何表格 |
