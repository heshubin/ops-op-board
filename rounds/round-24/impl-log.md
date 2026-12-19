# Round 24 实现记录（恢复「今天」红色虚线）

- 日期：2026-12-20
- 测试部署：@82 → **@83**；正式环境未推（v7 / @7）
- 文件：`src/css_main.html`
  - token `--z-today`：8 → 4。
  - `.vis-custom-time.board-today`：`z-index: 0` → `z-index: var(--z-today)`；补充注释说明须高于网格/周分隔线（1）且低于条块（5），否则今天落在隐藏的周日/周一时会被周分隔线盖住。
- 未改 JS、未改数据/功能。
- 发布：`clasp push -f` → `clasp version "v83: 恢复今天红线层级（不被周分隔线/网格遮住）"` → `clasp deploy -i <测试部署> -V 83`。
