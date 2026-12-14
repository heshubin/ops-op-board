# 看板项目迁移到 Trae 的方案

- 日期：2026-12-09
- 范围：只迁移「Ops × Tech 项目看板」这个项目的后续工作。Kiro 里的全局规则、技能、MCP 怎么搬到 Trae，按已有的 `../../trae-migration/trae-migration-prompt.md` 单独执行；本方案把它当作前置步骤。
- 原则：Kiro 这边的文件只读不改。2026-12-15 起，看板的代码和文档以 git 仓库 `D:\code\ops-op-board\`（远端 GitHub `heshubin/ops-op-board`，私有）为准。旧目录 `d:\code\kiroWP\docs\active\ops-op-board\` 只作为归档保留，里面还有截图和旧源码备份。历史文档里写的绝对路径都是旧目录。

---

## 1. Trae 是什么（调研结论）

| 项目 | 结论 | 来源 | 需要在 Trae CN 3.4.30 里实际核实吗 |
|---|---|---|---|
| 产品形态 | 字节跳动的 AI IDE，基于 VS Code。分 IDE 模式（Chat / Builder）和 SOLO 模式（SOLO Coder，自主规划并执行） | [trae.ai/ide](https://www.trae.ai/ide/)，[SOLO Coder 入门](https://www.trae.ai/blog/solo_tutorial_1112) | 不需要 |
| 国内版和国际版 | Trae CN（trae.cn）和 Trae Global（trae.ai）是两个版本，账号各自独立。主人用的是 Trae CN 3.4.30 | [magpie 插件说明](https://github.com/magpie-community/plugins/blob/main/packages/trae/README.md) | 不需要 |
| 规则 | 个人规则（user_rules）加项目规则（`.trae/rules/` 下的 Markdown）。新版规则文件支持 front-matter：`alwaysApply`（始终生效）、`globs`（按文件匹配）、`description`（按描述智能生效） | [Trae 教程](https://www.trae.ai/blog/trae_tutorial_0825)，[trae-rules-writer 技能](https://jindage.com/skills/trae-rules-writer) | **需要**：确认 3.4.30 支持哪几种生效方式 |
| 技能 | 支持 Agent Skills 开放标准（`SKILL.md` 目录，按需加载），分全局和项目级（`.trae/skills/`），IDE 模式和 SOLO 模式都能用 | [Skills 最佳实践](https://www.trae.ai/blog/trae_tutorial_0115)，[社区说明](https://github.com/MarcoNasi/TRAE-Tips/blob/main/Agents-Rules-Skills.md) | **需要**：有用户反馈部分 SKILL.md 生态识别不了（[issue #2253](https://github.com/Trae-AI/TRAE/issues/2253)），要实测能不能识别 |
| 自定义智能体 | 可以自定义智能体：写提示词、选可用工具；也可以作为子智能体（sub-agent）被调用 | [trae.ai/ide](https://www.trae.ai/ide/)，[Code Mode 说明](https://www.verdent.ai/guides/agent/trae-work-code-mode) | 不需要 |
| MCP | 在「设置 → MCP」里手动添加，粘贴 JSON，也有 MCP 市场。支持 stdio 和 URL 两种方式 | [trae-mcp](https://github.com/trae-community/trae-mcp)，[MCP 配置示例](https://browser.lol/ja/docs/mcp/trae) | **需要**：确认有没有项目级 MCP 配置文件 |
| 上下文 | 会给工作区建代码索引。按国际版隐私政策，建索引时会把代码临时上传，计算完 embedding 后删除明文 | [Trae 隐私政策](https://www.trae.ai/privacy-policy) | **需要**：看 Trae CN 的隐私条款和公司政策 |
| 企业版 | Trae CN 有企业版，支持 SAML 登录（通过火山引擎） | [火山引擎文档](https://docs.volcengine.com/docs/trae-cn/configure-saml-2-0-login) | 按公司需要决定 |
| 没有对应功能的 | Kiro 的 Hooks（事件钩子）、Workflow（多智能体编排加审查循环）、Spec、记忆库，Trae 没有完全对应的功能 | 对比后的结论 | — |

以上内容转述自公开资料。

## 2. Kiro 能力和 Trae 的对应关系

| Kiro 里做看板用到的 | Trae 里的替代办法 |
|---|---|
| Steering 规则（禁止碰生产、文件编码、编码规范等） | 个人规则加项目规则（`.trae/rules/`）。看板专用的项目规则已经写好，见第 4 节 |
| Skills | Trae Skills。看板用不到特殊技能 |
| MCP：google_workspace（推送 Apps Script 代码、建版本、部署） | **推荐改用 Google 官方的 clasp 命令行**，见第 3 节。也可以在 Trae 里配置同一个 google_workspace MCP |
| MCP：google-sheets（读表格） | 在 Trae 里配置同一个 MCP，只做只读核对 |
| MCP：Playwright（连接主人的 Chrome 走查） | 在 Trae 里配置同一个 MCP，用 CDP 连 `localhost:9222` |
| Workflow：写代码 → 走查 → 两路审查 → 汇总的循环 | 用 Trae 的自定义智能体加子智能体，手动推进循环。三个智能体：看板开发、看板走查、看板审查，提示词见 `04-Trae开工说明.md` |
| Workflow 的过程记录（计划、日志、报告） | 继续写在 `ops-op-board/` 目录下的 Markdown 里，每轮一个目录 |
| 记忆 | 关键决策都已经写进设计文档和 `01-看板功能说明.md`，不依赖记忆 |
| Hooks | 看板项目没用到 |

## 3. 关键环节：代码怎么发布到 Apps Script

Kiro 是通过 google_workspace MCP 推送代码、建版本、改部署的。在 Trae 里推荐改用 **clasp**（Google 官方的 Apps Script 命令行），原因有三：
- 只依赖终端，不受 MCP 掉线的影响。这个项目在 Kiro 里就因为 MCP 掉线中断过好几次。
- 推送、建版本、部署三步都有明确的命令，结果可以检查。
- 以本地 `src/` 为唯一来源，和 git 配合起来方便。

### 3.1 一次性准备（主人操作，大约 10 分钟）
1. 安装：`npm install -g @google/clasp`。本机有 Node v24。
2. 登录：`clasp login`。浏览器会打开授权页面，用 william.he@yamibuy.com 登录。登录凭证存在本机用户目录下，**不要放进任何仓库**。
3. 确认 Apps Script API 已经打开：https://script.google.com/home/usersettings 。之前已经开过。
4. 在 `ops-op-board/` 目录下新建 `.clasp.json`：
   ```json
   { "scriptId": "1T__5Fh_EXh6qlZsos_48W78pkuaIPQAiaY4_k5I_S8w6O_At8IWFd_SC", "rootDir": "src" }
   ```

### 3.2 第一次推送前必须核对（防止覆盖别人的改动）
`clasp push` 会用本地文件**整体覆盖**线上项目。第一次推送前要先做两件事：
1. 把线上代码拉到一个临时目录：新建空目录，在里面执行 `clasp clone 1T__5Fh_EXh6qlZsos_48W78pkuaIPQAiaY4_k5I_S8w6O_At8IWFd_SC`。
2. 和本地 `src/` 逐个文件比较，用 `git diff --no-index` 或者 VS Code 的比较功能。线上的 `.gs` 对应本地的 `.js`。如果有差异，先问主人，再决定以哪边为准。

### 3.3 每次发布的标准步骤
1. `clasp push`，把本地代码推到 HEAD。
2. 在 /dev 链接上自测。/dev 只有项目编辑者能打开。
3. `clasp version "vNN: 改动说明"`，记下返回的版本号。
4. `clasp deploy -i AKfycbxedk4Dl0KtwjfggtngjBr1E7lhkPPLC6-cpOYitJoMGZID91yxJtu8vuk_olkuAiKV-A -V <版本号> -d "Ops Board 测试"`，让测试部署指向新版本。
5. `clasp deployments`，确认「Ops Board 测试」指向新版本，「PD 看板 应用」仍然是版本 1。
6. 在 /exec 上走查。

**注意**：
- 不要用 `clasp deploy` 新建部署，也不要动「PD 看板 应用」那个部署。
- 新增 OAuth 权限后，需要主人在 Apps Script 编辑器里选中具体的文件和函数，再点「运行」，完成授权。

### 3.4 备选方案
如果公司电脑上装不了 clasp，就在 Trae 里配置和 Kiro 一样的 google_workspace MCP（用同一个 OAuth 账号），用 `manage_script_content`、`manage_script_version`、`manage_deployment` 这三个工具完成同样的三步。

## 4. Trae 工作区怎么配置

### 4.1 打开哪个目录
- 在 Trae 里只打开 `D:\code\ops-op-board` 作为工作区。这样索引范围小，规则只作用在看板上，也不会顺带索引其他业务仓库的代码。
- 这个目录是 git 仓库，远端是主人个人 GitHub 下的私有仓库 `heshubin/ops-op-board`，用法和 `kiro-knowledge` 一样。图片、截图、旧源码备份不进仓库（见 `.gitignore`）。提交和推送的规则见根目录 `README.md` 的「git 约定」。

### 4.2 规则
- **全局规则**：按 `trae-migration-prompt.md` 迁移。看板项目至少要有这几份：`no-production-access`、`global_forbidden_rules`、`file-encoding-rules`、`code_author`。
- **项目规则**：已经写好，放在 `ops-op-board/.trae/rules/project_rules.md`。内容是看板的数据安全、发布步骤、编码约束和交接文档入口。如果 Trae CN 3.4.30 要求 front-matter，就在文件头加上 `alwaysApply: true`。

### 4.3 MCP（都配在用户级，密钥不进项目目录）
| 服务 | 用途 | 注意 |
|---|---|---|
| playwright | 用 CDP 连主人的 Chrome 走查 /exec | 参数和 Kiro 里的配置一样，直接照抄 |
| google-sheets | 只读核对测试副本和辅助表格 | 禁止写正式表 |
| google_workspace | 备选的发布方式，或者看执行记录 | 授权过期时，主人要在浏览器里重新授权 |

### 4.4 自定义智能体（代替 Kiro 的 workflow）
| 智能体 | 职责 | 工具 |
|---|---|---|
| 看板开发 | 按任务改 `src/`，推送、建版本、部署，写实现记录 | 文件读写、终端（clasp）、google-sheets（只读） |
| 看板走查 | 以真人方式在 /exec 上测试、计时、截图，只用 [TEST] 测试数据，测完清理并核对 | Playwright、google-sheets（只读）、终端 |
| 看板审查 | 只读文档、代码和截图，从用户体验和功能回归两方面给结论，不改代码 | 文件只读 |

提示词全文见 `04-Trae开工说明.md`。在 SOLO 模式下，可以让「看板开发」把另外两个当作子智能体调用。

### 4.5 每一轮的节奏（代替 Kiro workflow 的循环）
1. **计划**：主人提需求，「看板开发」写 `round-N/plan.md`，列出改动点和需要主人决定的事项，主人确认后再动手。
2. **实现**：改代码，推送，建版本，部署，写 `round-N/impl-log.md`。
3. **走查**：「看板走查」按测试清单测试，写 `round-N/test-report.md`，截图逐张看。
4. **审查**：「看板审查」写 `round-N/review.md`，结论是通过或要修改。
5. **结束**：审查不通过就回到第 2 步，最多两轮，再不通过就问主人。通过以后更新设计文档、对照表和 `02-当前状态与未完成事项.md`。

## 5. 迁移步骤和检查项

| 步骤 | 做什么 | 谁来做 | 怎么算完成 |
|---|---|---|---|
| 1 | Kiro 这边收尾：停掉 workflow，清理测试数据，写好交接状态 | Kiro | `02-当前状态与未完成事项.md` 写好 |
| 2 | 按 `trae-migration-prompt.md` 迁移全局规则、技能和 MCP | Trae | 那份文档里的完成标准都达到 |
| 3 | 装 clasp 并登录，写 `.clasp.json` | 主人 | 运行 `clasp deployments` 能列出 3 个部署 |
| 4 | 用 Trae 打开 `ops-op-board` 目录，确认项目规则生效 | 主人 | 问 Trae「这个项目必须遵守哪些规则」，回答里要有禁止碰正式表、只用 [TEST] 测试数据、发布三步 |
| 5 | 建三个自定义智能体 | 主人 | 三个都能选到 |
| 6 | 第一次核对线上和本地是否一致（第 3.2 节） | 看板开发 | 写出比较结果，有差异就问主人 |
| 7 | 处理 `02` 里列出的未完成事项 | 按第 4.5 节的节奏 | 审查通过 |

## 6. 风险和建议

| 风险 | 说明 | 建议 |
|---|---|---|
| 代码上传 | Trae 建索引时会把代码临时上传到字节的服务器。看板代码里没有密钥，但有表格 ID 和同事邮箱 | 按公司政策判断能不能用。只打开 `ops-op-board` 目录，不打开整个 `d:\code` |
| 同事能改线上代码 | 同事有 Apps Script 项目的编辑权限，可以以 William 的身份读写表格、发邮件 | 把同事的权限改成「查看」 |
| 覆盖线上代码 | `clasp push` 会整体覆盖线上项目 | 每次推送前都先拉一次线上代码比较，第 3.2 节 |
| 测试副本里是真实数据 | 主人开会用的就是这份数据 | 只用 [TEST] 行测试，测完核对。项目规则里写了这条 |
| Trae 的模型和 Kiro 不同 | 执行风格和质量可能不一样 | 先用一个小任务试跑一遍完整流程，例如删掉 MailAuthTest，或者把 1 条建议项修掉 |
| 授权过期 | clasp、google_workspace、Playwright 那边的 Google 登录都可能过期 | 遇到时停下来请主人重新授权，不要绕过 |
