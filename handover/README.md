# 看板交接入口（Kiro → Trae）

「Ops × Tech 项目看板」后续改在 Trae 上开发。按下面的顺序读：

| 顺序 | 文件 | 内容 | 给谁看 |
|---|---|---|---|
| 1 | `02-当前状态与未完成事项.md` | 当前版本 v26、最后一个 Kiro workflow 停在哪一步、待办清单 | 主人、Trae |
| 2 | `01-看板功能说明.md` | 规则、角色、各视图怎么用、自动化、资源 ID、代码结构、容易踩的坑 | Trae、接手的人 |
| 3 | `03-Trae迁移方案.md` | Trae 调研、和 Kiro 的功能对照、发布方式（clasp）、风险 | 主人 |
| 4 | `04-Trae开工说明.md` | 准备步骤、3 个智能体的提示词、第一次对话怎么说、检查项 | 主人 |
| 5 | `05-测试环境测试体系.md` | 测试环境隔离、备份与基线、L1–L6 测试分层、执行命令、清理恢复、发布门禁 | 主人、Trae |
| 6 | `06-动画制作经验.md` | 吉祥物/微动效方法论：素材生成与切帧、按环境选型矩阵、性能与按需加载、逐帧走查、踩坑清单、开放视野 | 主人、Trae |

其他资料：
- 项目规则：`../.trae/rules/project_rules.md`。在 Trae 里打开 `ops-op-board` 目录后自动生效。
- 设计文档：`../2026-11-30-ops-op-board-design.md`，决策 D1–D28。
- 对照表：`../verification/decision-traceability.md`。
- 源码：`../src/`，77 个文件，对应 Apps Script 项目 `1T__5Fh_…8IWFd_SC`。
- 仓库说明、发布命令、git 约定：`../README.md`。
- 全局规则、技能、MCP 已由主人迁移到 Trae（迁移说明在 `d:\code\kiroWP\docs\active\trae-migration\trae-migration-prompt.md`）。

## 交接完成情况（2026-12-15）

| 项 | 状态 |
|---|---|
| Kiro workflow | 全部停止。最后一轮停在测试之后，v26 还没做审查 |
| 测试数据 | 已清理，和基线核对一致 |
| 代码和文档 | 已复制到 git 仓库 `D:\code\ops-op-board`，远端 `heshubin/ops-op-board`（私有） |
| Trae 项目规则 | `.trae/rules/project_rules.md` |
| 发布方式 | clasp。`.clasp.json` 已建好，主人还要装 clasp 并登录 |
| 旧目录 | `d:\code\kiroWP\docs\active\ops-op-board\` 只归档，不再修改 |
