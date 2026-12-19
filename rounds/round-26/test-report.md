# Round 26 测试报告（正式环境发布 v8）

- 日期：2026-12-20

## 发布前检查

| 项 | 结果 |
|---|---|
| 正式线上基线 | 与 git `c633afc`（正式 v7）逐文件一致：`PROD MATCHES c633afc (v7) EXACTLY` |
| 正式线上独有文件 | 无 |
| 本地与正式差异 | 全部为 v7 之后测试 @84 已验收改动 |

## 发布后核对

| 项 | 结果 |
|---|---|
| 版本 | `Created version 8` |
| 部署 | 固定正式部署 `AKfycby28-...` 更新为 `@8`；`clasp deployments` 显示 `@HEAD` 与 `@8` |
| 源码回读 | 正式项目回读 81 个文件与本地 `src/` SHA256 全部一致：`PROD REMOTE MATCHES LOCAL` |
| 页面只读验证 | 打开正式入口 `https://script.google.com/a/macros/yamibuy.com/s/AKfycby28-.../exec?v=8`：标题「Ops Board」、tabs 时间轴 108 / 状态看板 108 / 风险清单 9 / 例会，`syncTodayMarker` 函数、吸顶 CSS、管理下拉与新版页头视觉已加载；控制台 0 error；截图 `C:\Users\Willi\rounds\round-23\shots\prod-v8-check.png` 已打开查看 |
| 数据安全 | 正式页面只读打开与只读 DOM/样式检查，未点击保存/新增/拖动等写操作，未修改正式表；未动「PD 看板 应用」部署 |
