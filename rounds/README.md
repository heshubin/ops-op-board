# 每一轮的工作记录

在 Trae 里，每一轮改进都建一个目录 `round-N/`，N 从 1 开始，里面放：

| 文件 | 谁写 | 内容 |
|---|---|---|
| plan.md | 看板开发 | 改动点、测试清单、需要主人决定的事，主人确认后才动手 |
| impl-log.md | 看板开发 | 改了哪些文件、Apps Script 版本号、自测结果 |
| test-report.md | 看板走查 | 逐项结果、耗时、截图文件名、测试数据清理和核对 |
| review.md | 看板审查 | 每条问题标阻塞或建议，结论写「通过」或「需修改」 |

截图放在 `round-N/screens/`，只保存在本机，不进 git。

Kiro 时期的轮次记录在根目录的 `workflow/`、`workflow-ux/`、`workflow-ux3/`，第 1 轮从 v26 开始。
