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
