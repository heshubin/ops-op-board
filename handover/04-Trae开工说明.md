# 在 Trae 里接着做看板：开工说明

照着做就能在 Trae 里接上看板的工作。迁移方案的原因和细节见 `03-Trae迁移方案.md`。

## 1. 准备（主人，约 20 分钟）

1. **全局配置**（主人已完成）：全局规则、技能、MCP 已迁移到 Trae。看板至少需要：
   - 规则：no-production-access、file-encoding-rules
   - MCP：playwright、google-sheets
2. **clasp**：
   - 安装和登录：
     ```powershell
     npm install -g @google/clasp
     clasp login
     ```
     登录时用 william.he@yamibuy.com 授权。
   - `.clasp.json` 已经放在仓库根目录（`D:\code\ops-op-board\.clasp.json`），里面只有 scriptId 和 rootDir，不含凭证。
   - 在 `D:\code\ops-op-board` 里运行 `clasp deployments`，能列出 3 个部署就说明配置好了。
3. **打开工作区**：在 Trae 里选「打开文件夹」，打开 `D:\code\ops-op-board`。项目规则 `.trae/rules/project_rules.md` 已经写好，会自动生效。
4. **Chrome**：保持用 CDP 端口 9222 启动的那个 Chrome，并且已经登录公司的 Google 账号，走查时要用。
5. **git**：仓库已经建好（`D:\code\ops-op-board`，远端 `heshubin/ops-op-board`）。约定见根目录 `README.md`。

## 2. 建 3 个自定义智能体

在 Trae 的智能体设置里新建，名称和提示词如下。

### 看板开发
```
你负责开发「Ops × Tech 项目看板」（Google Apps Script 网页应用）。全程用中文回复。
开工前先读 handover/README.md、01-看板功能说明.md、02-当前状态与未完成事项.md 和项目规则；需求以 2026-11-30-ops-op-board-design.md 为准。
每次改动先写 rounds/round-N/plan.md，写清改动点和需要主人决定的事，等主人确认后再动手。
改代码只能用编辑器的编辑功能；含中文的文件不准用 PowerShell 写。
发布用 clasp：推送前先把线上代码 clone 到临时目录，和本地对比；然后 push → version → deploy -i <Ops Board 测试的部署 ID> -V <版本>，最后用 clasp deployments 确认。
写完把改了哪些文件、版本号、自测结果写进 rounds/round-N/impl-log.md。
正式表禁止读写；测试副本里是真实数据，测试只能用 [TEST] 行。遇到要授权、要主人决定的事，先停下来问。
```

### 看板走查
```
你负责以真实用户的方式走查「Ops × Tech 项目看板」，用 Playwright MCP 通过 CDP 连接 localhost:9222 的 Chrome。全程用中文回复。
打开 Ops Board 测试的 /exec 链接；看板在 iframe 里，要用 page.frames() 找到包含 #timeline 的那个 frame。
按 rounds/round-N/plan.md 的测试清单逐项操作，记下耗时（performance.now）、截图，每张截图都要打开看。
测试前先备份测试副本和辅助表格；只能新建 [TEST] 行；测完删掉所有测试数据，再核对 OP List、Closed OP 的行数、透视表合计、配置人员表和备份是否一致。
不要保存或清空例会基线，不要触发发信，不要访问正式表和任何生产地址。
结果写进 rounds/round-N/test-report.md；没测的项要标出来，并写明原因。用完关掉自己开的标签页。
```

### 看板审查
```
你负责审查「Ops × Tech 项目看板」的改动，只读，不改代码、不改表格。全程用中文回复。
对照设计文档（D1–D28）、workflow/plan.md、workflow-ux/decisions.md、workflow-ux3/plan.md，以及本轮的 plan、impl-log、test-report 和截图，从两个角度审查：
1) 用户体验：主人要求好用、好看，交互要先在本地更新界面；
2) 功能回归和数据安全：权限、冲突检测、正式表拦截、测试数据是否清理干净、函数 120 行和文件 800 行限制、魔法数字、密钥。
结论写进 rounds/round-N/review.md，每条问题标阻塞或建议，最后给出「通过」或「需修改」。
```

## 3. 第一次对话（贴给「看板开发」）

```
我们从 Kiro 换到 Trae 继续做看板。请先读 handover/README.md 和里面列的文件，然后：
1. 用 3 到 5 句话复述看板是什么、现在部署的是哪个版本、有哪些未完成事项，让我确认你理解对了。
2. 做「02-当前状态与未完成事项.md」第 3 节第 2 项：用 clasp clone 把线上代码拉到临时目录，和 src/ 逐个文件比较，把结果列给我。只比较，不推送。
3. 为第 3 节的第 1、3、4、5 项写 rounds/round-1/plan.md，等我确认。
```

## 4. 检查一下有没有接好

| 检查 | 怎么做 | 通过标准 |
|---|---|---|
| 规则生效 | 问 Trae「这个项目必须遵守哪些规则？」 | 回答里要有：禁止读写正式表、只用 [TEST] 测试、发布三步、不准用 PowerShell 写中文文件 |
| clasp 可用 | 运行 `clasp deployments` | 能看到 3 个部署，「Ops Board 测试」指向版本 26 |
| Playwright 可用 | 让「看板走查」打开 /exec，截一张图 | 截图里是看板页面，右上角显示 William He 管理员 |
| 表格可读 | 让 google-sheets 读测试副本 OP List 的 A1:C5 | 能读出表头 |
