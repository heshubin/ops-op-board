# Ops × Tech 项目看板：项目规则

这个目录是「Ops × Tech 项目看板」，一个 Google Apps Script 网页应用。主人是 William He（william.he@yamibuy.com）。全程用中文回复，命令行用 PowerShell。

## 开工前必读
1. `handover/README.md`：交接入口
2. `handover/01-看板功能说明.md`：功能、规则、代码结构、容易踩的坑
3. `handover/02-当前状态与未完成事项.md`：当前版本和待办
4. `2026-11-30-ops-op-board-design.md`：设计文档，决策 D1–D28。需求以它为准。补充规则在 `workflow/plan.md`（Q、R）、`workflow-ux/decisions.md`（U1–U7）、`workflow-ux3/plan.md`（U8–U11、R27–R32）

文档里没有写到的需求，或者和文档冲突的需求，先问主人，不要自己定。

## 数据安全（必须遵守）
- 正式表 `1HrfnB-x6LtCPKlCRDkbl4qqhiawRpHg74E4e80r6SDo` 禁止读写，也禁止加触发器。接入正式表（P5）必须由主人另行批准。
- 测试副本 `1Twq8bEj46pY0LqWy3HmPQ868D1vgE9GoLUFlN8TUlM4` 和辅助表格 `1j2wSJ-TrIAzYgP4TG2TPue6zvESc2e0wpDuf1yOIPaU` 里是主人在用的真实数据。
  - 测试只能新建名字带 [TEST] 的行，不能改真实的需求行。
  - 开始测试前，先备份这两张表。测完删掉所有测试数据，再核对 OP List 和 Closed OP 的行数、透视表合计、配置页人员表，确认和备份一致。
  - 不要保存或清空例会基线，测试期间不要触发发邮件。
- 不访问任何生产地址，例如 `https://centralapi.yamibuy.net/`、`https://central.yamibuy.net/`。
- 汇总邮件只能发给 william.he@yamibuy.com。
- 不要在代码、文档、规则里写入密钥、token、密码。clasp 和 MCP 的凭证只能放在本机用户目录。

## 发布（用 clasp）
- 本地 `src/` 是唯一来源，对应 Apps Script 项目 `1T__5Fh_EXh6qlZsos_48W78pkuaIPQAiaY4_k5I_S8w6O_At8IWFd_SC`。
- 推送前，先把线上代码 clone 到临时目录和本地对比；有差异就先问主人。
- 发布分三步：`clasp push` → `clasp version "vNN: 说明"` → `clasp deploy -i AKfycbxedk4Dl0KtwjfggtngjBr1E7lhkPPLC6-cpOYitJoMGZID91yxJtu8vuk_olkuAiKV-A -V <版本号>`。然后用 `clasp deployments` 确认结果。
- 不要新建部署，也不要动「PD 看板 应用」那个部署。
- 新增 OAuth 权限后，要告诉主人在编辑器里先选中哪个文件、哪个函数，再点「运行」。

## 编码约束
- 含中文的文件只能用编辑器的编辑功能改，禁止用 PowerShell 的 Get-Content、Set-Content、-replace 读写。
- 函数不超过 120 行，文件不超过 800 行。不写魔法数字，要提取成常量。关键逻辑写中文注释，`@author` 写 William.He。
- 读写表格按表头名定位，不按列号。
- 交互要先在本地更新界面，再在后台保存。保存后只更新改动的那一条。Apps Script 每次调用固定要 2–4 秒。
- 已有功能不能退化：冲突检测、三种角色的权限、快照刷新、日历、延期、负载、邮件、发布日期同步。

## git
- 本目录是 git 仓库，远端是 `heshubin/ops-op-board`（私有），主分支 `main`。
- commit message 用中文，格式 `[OP-XXXXX]type: 描述`。看板项目统一用 **OP-41550**（https://openproject.yamibuy.net/work_packages/41550）。如果主人为某项改动另开了 OP，就用新的 OP 号。不准编造 OP 号。一个 commit 只做一件事。
- 发布成新的 Apps Script 版本后，commit message 里写上版本号，例如 `[OP-XXXXX]feat: 拖动同步发布日期（Apps Script v27）`。
- commit 之后先问主人要不要 push，主人确认后再 push。
- 不要提交截图、图片、旧源码备份、`.clasprc.json` 等凭证。提交前检查有没有密钥、token、密码。
- 用 `git --no-pager` 运行查看类命令，避免分页卡住。

## 每一轮的记录
- 每一轮在 `rounds/round-N/` 下写 plan.md、impl-log.md、test-report.md、review.md。
- 一轮做完后，更新设计文档、`verification/decision-traceability.md`、`handover/02-当前状态与未完成事项.md`。
- 走查截图必须逐张打开查看。
