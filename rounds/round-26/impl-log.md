# Round 26 实现记录（正式环境发布 v8）

- 日期：2026-12-20
- 测试部署：@84（v84 / 85 内容一致）；正式：@7 → **@8**

## 发布前对比

- 拉取正式项目当前线上源码到 `C:\Users\Willi\AppData\Local\Temp\prodcheck-20261220a`（scriptId `1KGqMNoCBlORTDejhmj82IlaJGO6qXGOVZ_JUK_FuIOkEcDvdxRD8RCmj`）。
- 与 git 提交 `c633afc`（「测试 v58 / 正式 v7」）导出源码逐文件 SHA256 比对：**PROD MATCHES c633afc (v7) EXACTLY**，说明正式线上无额外修补/漂移。
- 与本地 `src/` 对比：差异均为 c633afc 之后、测试 @84 已验收的改动（新增 `js_item_refresh.html`、`js_legend.html`、`js_sticky.html`、`js_today.html` 等）；无正式独有文件。
- 静态检查通过；不含密钥/凭证。

## 发布命令

1. `clasp -P .clasp.prod.json push -f` → `Pushed 81 files`（含 `src\js_today.html` 等）。
2. `clasp -P .clasp.prod.json version "v8: UI 升级（P0-P3 视觉与交互优化、负载紧凑块、窄条块文字、铃铛角标、顶部吸顶、图例与说明、今天红线增强）"` → `Created version 8`。
3. `clasp -P .clasp.prod.json deploy -i AKfycby28-7ZYtvmZRjNDSsFHQc4PTVwLBuClhQNZ2UnX7tIOyyy9QU7Ol8QXu4x5oQ34Ueh -V 8` → 正式部署 `@8`；`clasp -P .clasp.prod.json deployments` 显示固定正式部署 `@8` 与 `@HEAD` 两个部署（未新建部署，未动「PD 看板 应用」）。
4. 回读正式项目源码到临时目录逐文件 SHA256 比对 → `PROD REMOTE MATCHES LOCAL`（81 个文件）。
