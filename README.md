# Ops × Tech 项目看板

技术组和业务对接用的项目看板：Google Apps Script 网页应用，数据源是 Google Sheet「Ops Project List」。看板提供时间轴、状态看板、风险清单、例会视图，操作写回表格，并自动处理编号、排序、归档、延期顺延和提醒。

- 作者：William He（william.he@yamibuy.com）
- 当前部署：「Ops Board 测试」= Apps Script **v29**（2026-12-15：Round 2 收尾非阻塞建议，v29 把 R2-1 改成悬浮卡就地刷新）
- 数据源：测试副本（里面是真实数据）。接入正式表属于 P5，需要主人另行批准
- 开发工具：Trae（2026-12-15 从 Kiro 交接过来）

## 先读这些

1. `handover/README.md`：交接入口
2. `handover/02-当前状态与未完成事项.md`：现在做到哪、接下来做什么
3. `handover/01-看板功能说明.md`：完整的功能、规则、代码结构、容易踩的坑
4. `2026-11-30-ops-op-board-design.md`：设计文档，决策 D1–D28
5. `.trae/rules/project_rules.md`：在 Trae 里自动生效的项目规则

## 目录

| 目录 / 文件 | 内容 |
|---|---|
| `src/` | Apps Script 源码（77 个文件，`.js` 在线上对应 `.gs`），通过 clasp 和线上项目同步 |
| `.clasp.json` | clasp 配置（只有 scriptId 和 rootDir，不含凭证） |
| `.trae/rules/` | Trae 项目规则 |
| `handover/` | Kiro → Trae 的交接资料 |
| `2026-11-30-ops-op-board-design.md` | 设计文档 |
| `verification/` | D1–D28 对照表和验收记录 |
| `workflow/`、`workflow-ux/`、`workflow-ux3/` | Kiro 时期每一轮的计划、实现记录、测试报告、审查结论 |
| `ux-test/`、`data-import/` | 体验走查报告、12/2 导入正式数据的报告 |
| `rounds/` | Trae 时期每一轮的记录（见 `rounds/README.md`） |
| `board.html` | 最早的静态看板，只作参考 |

历史文档里的绝对路径 `d:\code\kiroWP\docs\active\ops-op-board\` 是旧目录。旧目录作为归档保留，截图和旧源码备份都在那里。

## 发布（clasp）

```powershell
# 一次性准备
npm install -g @google/clasp
clasp login                       # 用 william.he@yamibuy.com 授权，凭证存在本机用户目录

# 推送前：把线上代码拉到临时目录，和 src/ 逐个文件比较
mkdir $env:TEMP\ops-live; cd $env:TEMP\ops-live
clasp clone 1T__5Fh_EXh6qlZsos_48W78pkuaIPQAiaY4_k5I_S8w6O_At8IWFd_SC
# 比较后回到仓库根目录

# 发布三步
clasp push
clasp version "vNN: 改动说明"
clasp deploy -i AKfycbxedk4Dl0KtwjfggtngjBr1E7lhkPPLC6-cpOYitJoMGZID91yxJtu8vuk_olkuAiKV-A -V <版本号> -d "Ops Board 测试"
clasp deployments                 # 确认「Ops Board 测试」指向新版本，「PD 看板 应用」仍是 1
```

不要新建部署，也不要动「PD 看板 应用」。

## git 约定

- 远端：`https://github.com/heshubin/ops-op-board`（私有），主分支 `main`。
- OP：[OP-41550](https://openproject.yamibuy.net/work_packages/41550)，记录看板项目本身。
- commit message：中文，格式 `[OP-41550]type: 描述`，type 用 feat / fix / docs / chore 等。一个 commit 只做一件事。发布了新的 Apps Script 版本，就在描述里写上版本号。
- 流程：每发布一个版本或完成一轮，提交一次；提交后先问主人，再 push。
- 线上代码以 git 里的 `src/` 为准。有人在 Apps Script 编辑器里直接改了代码，先用 `clasp pull` 拉到一个分支，对比后再合并，不要直接覆盖。
- 不进仓库：截图、图片、旧备份、凭证（`.gitignore` 已排除）。
