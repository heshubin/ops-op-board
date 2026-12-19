# Round 25 测试报告（今天隐藏列时视觉 + 一键展开）

- 日期：2026-12-20
- 测试版本：**v84**（部署 @84；远程源码回读哈希 REMOTE MATCHES LOCAL）
- 正式环境：未推，仍 v7 / @7
- 数据安全：未写任何表格；只在浏览器里切换视图开关，测完已恢复为默认（showAllDates=false）。

## 实测（1440 测试环境，今天 12/20 周日，默认隐藏周末）

### 隐藏态（初始）
- `isTodayColumnHidden()` true；`.board-today` class = `vis-custom-time board-today is-hidden-day`。
- 红线：`border-left: 3px solid rgb(229, 72, 77)`、`opacity: .95`、`box-shadow: rgb(255,255,255) 1px 0 0, rgb(255,255,255) -1px 0 0`；x=704（与周分隔线重合，但有白边+实线，清晰可辨）。
- 胶囊：文本 `今天 12/20（日） · 点击显示`，rect 159×23，x=711 y=731；title `今天所在列被隐藏（周日 / 周一默认不显示），点击展开「显示全部日期」`；`pointer-events: auto; cursor: pointer; role=button`；白描边 + 阴影。
- 截图 `C:\Users\Willi\rounds\round-23\shots\v84-today-hidden-label.png` 已打开查看：红色实线 + 白色边线明显，底部红色胶囊带「点击显示」。

### 点击胶囊
- 真实鼠标点击胶囊中心后：`VS.showAllDates=true`，工具栏「显示全部日期」checkbox 勾选；周六日列展开，`isTodayColumnHidden()` false；`.board-today` 去掉 `is-hidden-day`，恢复 `2px dashed` 红色虚线，x=704→682（落到周日 12/20 列内），胶囊恢复 `今天 12/20`、无 title/role、pointer-events none；表头出现 20/21 列。
- 截图 `v84-today-revealed.png` 已查看：周日 12/20 列显示，红色虚线在列内，不再与周分隔线叠加。

### 再取消「显示全部日期」
- 取消勾选后：`VS.showAllDates=false`，`.board-today` 恢复 `is-hidden-day`，胶囊恢复 `今天 12/20（日） · 点击显示`。

## 控制台
- 0 error。
