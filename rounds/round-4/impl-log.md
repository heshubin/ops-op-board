# Round 4 实现记录：亚米品牌视觉与动效

- 时间：2026-12-15
- 版本：**v31**（初版，页头大面积品牌红）→ **v32**（收敛，现网版本）
- 线上代码与本地 `src/` 对比：推送前 `clasp clone` 逐文件 hash 比对，差异只有本轮改动的 6 个文件（`css_main`、`css_dialogs`、`css_admin`、`css_ux3`、`index`、新增 `css_brand`），没有别的改动

## 1. 改了哪些文件

| 文件 | 改动 |
|---|---|
| `src/css_main.html` | `:root` 新增品牌 token（`--brand` `--brand-dark` `--brand-tint` `--brand-ink` `--danger` `--ease` `--t-fast`）；页头改白底 + 3px 品牌红细条；`.env-badge` 改琥珀、`.hdr-chip`/`.hdr-note`/`.visitor small`/`.updated` 改浅色系；`.btn-header` 改白底描边；`.btn-primary`、`.tab.on` 用品牌红；`.seg button.on`、`.btn-max.on` 用深蓝；`.card` 加 1px 描边；`.cur-week-band`、`.bg-plan`、`.vis-item.vis-selected`、`.plan-table th.cur` 改品牌色系 |
| `src/css_brand.html` | **新增**（最后引入）：`.brand-mark` 红圆 34px、`.brand-text`/`.brand-word` 字标、`brand-in` 入场、可点击元素过渡与悬停抬升、`:focus-visible` 品牌环、空状态「y.」小标记 `empty-float`、窄屏页头折两行、`prefers-reduced-motion` 关闭动效 |
| `src/css_dialogs.html` | `.btn-danger` 用 `--danger` + hover 底色；`.drawer-head` 渐变改品牌浅底 |
| `src/css_admin.html` | `.team-cell.cur` 改品牌浅底浅边；`.ld:hover` 环改品牌红；`.hdr-bell` 改白底描边（白页头上要能看清），badge 边框改白 |
| `src/css_ux3.html` | `.set-tab.on` 用品牌红 |
| `src/index.html` | 页头结构：内联 SVG「y.」+ `YAMI 亚米` 字标 + 原 `h1#hdr-title` 降为副标题；引入 `css_brand` |

- **零 JS 改动**：`js_main.renderHeader` 仍然写 `#hdr-title` 与 `#hdr-env`，元素和 id 都保留；业务逻辑、权限、拖拽、发布规则全未触碰。
- 中文注释统一 `@author William.He`；`css_main.html` 约 300 行、`css_brand.html` 约 50 行，均在 800 行以内。

## 2. 版本与部署

| 步骤 | 结果 |
|---|---|
| `clasp push` | 77 个文件（11:13:43） |
| `clasp version` | v31「亚米品牌视觉与动效」、v32「品牌视觉收敛（白底页头 + 品牌红细条）」 |
| `clasp deploy -i AKfycbxedk4Dl0KtwjfggtngjBr1E7lhkPPLC6-cpOYitJoMGZID91yxJtu8vuk_olkuAiKV-A` | 现指向 **@32** |
| `clasp deployments` | 3 个：`@HEAD`、`PD 看板 应用 @1`（没动）、测试部署 `@32` |

## 3. 自测（浏览器实测）

在主人 Chrome 上按 1440×900、1024×768 两个宽度实测，逐项核对 computed style，不只是看图：

- `--brand` = `#e60012`，`.btn-primary` = `rgb(230,0,18)`，`.tab.on` 文字与下划线同色，`.brand` 动画 `brand-in` 生效。
- `.btn` / `.kcard` 的 `transition-property` = `background-color, border-color, box-shadow, transform`。
- `#loading .spinner` 的 `border-top-color` = `rgb(230,0,18)`。
- `--red` 仍是 `#e5484d`、`--danger` = `#a61b1b`，语义红与危险红没有混用。
- 1024 宽页头折两行（116px），不再出现「中国时间」竖排；1440 宽无横向溢出（`scrollWidth 1425 ≤ 1440`）。

## 4. 踩到的坑

1. 空状态第一版把 130px「y.」当背景图，`#tl-empty` 只有 52px 高，水印被裁掉且没有透明度，截图里像一个红球压在文字上。改成文字前的 20px 小标记，用 `::before` + 2px 上下浮动。
2. 页头初版用整条黑→红渐变，主人否决（见 plan 第 9 节），v32 收敛成白底 + 3px 细条。
3. Apps Script 页面刷新有缓存：`clasp deploy` 之后第一张截图仍拿到旧样式，`page.reload()` 并等 iframe 出现 `.topbar` 之后才是新版本。走查截图必须重新加载再拍。
4. Playwright 的 iframe 是跨源嵌套，`page.screenshot` 能拍到，但选择器要按 frame 找 `.topbar` 所在的那一层（本页第 3 个 frame）。

## 5. v33：logo 改用亚米官方文件

- 来源：主人提供的 `Yami Logo.png`（5387×2137，透明底）与 `Yami Logo Stacked.png`（2141×2859）。
- 处理：用 `rounds/round-4/screens/make-logo.ps1`（System.Drawing）读 alpha 通道找内容边界，裁出左侧圆形图标 2137×2133，双三次缩到 **96×96**（显示 34px，2 倍清晰度），存 `logo-mark.png`（2.1 KB），再转 base64 写进 `css_brand.html` 的 `:root { --logo-img: url("data:image/png;base64,…"); }`。
- 使用处：`.brand-mark`（34px，页头）和 `.tl-empty::before`（20px，空状态），共用同一个变量，CSS 里只存一份 base64。
- `index.html`：`.brand-mark` 里的手画 `<svg>` 删掉，只留空 `<span class="brand-mark" aria-hidden="true"></span>`；`YAMI 亚米`、`#hdr-title`、`#hdr-env` 不变。
- 为什么不直接用横版整图（图标 + 字标）：整图缩到 34px 高时，字标里的「亚米」只有几个像素宽，糊成一团；文字用 HTML 字体渲染更清楚。若以后要换成整图，把 `--logo-img` 换成 80px 高的横版裁图即可。
- 踩坑：PowerShell 脚本里有中文注释时，PS 5.1 按 ANSI 读会把后续行吞掉，循环变量全成了空值；改成纯 ASCII 注释后正常。另外源图是透明底，判「有内容」要按 alpha，不能只看 RGB。
- 版本：`clasp push` → `clasp version "v33: 页头改用官方 logo 图标"` → 部署到测试部署 **@33**。

## 6. v34：页头名称简化

- 主人反馈「Ops × Tech 项目看板」这个名字太长。确认口径后改成 **「Ops × Tech 看板」**（去掉「项目」两字，保留团队标识）。
- 改动：`ConstantsUi.js` 的 `BOARD_NAME`；`index.html` 顶部注释同步。
- 未改：`Constants.js` 的 `WEBAPP_TITLE`（浏览器标签「Ops Board（测试）」）、`ConstantsP4.js` 的邮件标题前缀 `[Ops Board 测试] 汇总 `——这两处是部署与邮件的识别名，不属于页头标题。
- 版本：v34，部署到测试部署 **@34**。页头副标题宽度从约 118px 缩到约 96px，和「YAMI 亚米」字标更平衡（截图 `r4-27`）。

## 7. v35：未来 4 周计划窗口底色

- 主人反馈主区域出现一片浅红、不如原来的好看（截图 `f68a63…`）。定位到 `.vis-item.vis-background.bg-plan`（未来 4 周计划窗口，12/15–1/9 跨四整列）：品牌化时从 `rgba(58,111,216,.03)`（淡蓝灰）改成了 `rgba(230,0,18,.03)`（3% 品牌红），面积大、显粉。
- 处理：计划窗口只是「范围提示」，不用警示色，改回淡蓝灰 `rgba(58,111,216,.03)`，边框同步回 `rgba(58,111,216,.2)`。
- 当前周列 `#fff2f3`、本周周卡片浅底保持不变（原来就是淡粉 `#fff1f1`，属于「本周」语义）。
- 版本 v35，部署到测试部署 **@35**；computed `bg-plan` 回到 `rgba(58, 111, 216, 0.03)`，截图 `r4-28`。
- 小插曲：第一次 `clasp version` 撞到 `getaddrinfo EAI_AGAIN script.googleapis.com`（临时 DNS 故障），push 已成功，重试版本与部署即可。

## 8. v36：主按钮底色改回蓝色

- 主人对比小卡片的「打开详情」按钮：原来蓝底、现在红底，「红色按钮看着很奇怪」，要求按钮底色保持之前的颜色。
- 处理：`.btn-primary` 回退为原来的 `--blue`（`#3a6fd8`）、hover `#2f5fc4`。品牌红只保留在 logo、页头顶部 3px 细条、当前标签下划线与文字；危险按钮仍是深砖红 `--danger`。
- 影响：保存、打开详情、修改延期、例会回顾等所有主按钮都回到蓝色，与 v30 一致。
- 版本 v36，部署到测试部署 **@36**；实测 `.btn-primary` computed `rgb(58, 111, 216)`，截图 `r4-29`。

## 9. v37：时间轴日期表头逐日显示

- 主人反馈日历表头现在隔一天才显示一个日期（「三 9、五 11、日 13→…」），希望像以前一样每天都显示。
- 原因：vis-timeline 用 `maxMinorChars`（默认 7）× 量出来的「0」字宽（约 7px）≈ 49px 当作每个日期格的最小宽度；我们的表头是「三 15」带中文星期（约 28px），格子 29–31px 时被 vis 判成放不下，自动把步长翻倍成 2 天。不是这轮样式改出来的。
- 处理：`ConstantsUi.js` 的 VIEW 新增 `AXIS_MAX_MINOR_CHARS = 4`（≈28px，刚好是「三 15」的宽度），`js_timeline.html` 的 `timelineOptions` 传 `maxMinorChars`。
- 实测（1440 宽，4 周）：`step=1`，表头「二 8 三 9 四 10 … 日 13→ 一 14 二 15 …」每天都有；2 周同样逐日；8 周仍自动隔天（只写数字「15 17 19…」）；季度显示月份。窄窗口放不下时 vis 仍会自动隔天，不会叠字。
- 版本 v37，部署到测试部署 **@37**（clasp 那条命令曾超时转后台，后台日志显示又建了一个空壳 v38，部署指向的是 v37）；截图 `r4-30`、`r4-31`。

## 10. v39：日期表头菜单加「关闭」按钮

- 主人点日期表头后弹出的标记菜单（`.cal-pop`）只能点外面或按 Esc 关闭，看不到可以触发关闭的地方。
- 处理：`js_header_mark.html` 的 `calendarPopBody` 标题行改为「日期 + 关闭按钮」，按钮复用 `UXT.CLOSE` 和 `closeFloatingPops`，与工具栏「使用说明」浮层（`.tl-help`）一致；样式沿用 `.cal-pop h4` 的左右两端对齐。
- 实测：点「四 17」弹出 `12/17（四）` + 「关闭」，点击后浮层移除（`r4-32`）；原有「点外面 / Esc / 点了标记后自动关」都还在。
- 版本 v39，部署到测试部署 **@39**。
