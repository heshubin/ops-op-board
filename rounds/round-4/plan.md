# Round 4 计划：亚米品牌视觉与动效

- 编写时间：2026-12-15
- 编写人：看板开发（Trae），@author William.He
- 起因：主人上传亚米 PC 站 logo（红底圆形白色「y.」+ 黑色「YAMI 亚米」字标），要求「做完功能后延伸做一些视觉和效果上的设计和美化，让看板更具亚米元素和气息」。
- 依据：本轮只读盘点（`src/css_main.html` 的 `:root`、`index.html` 页头、`css_dialogs.html`/`css_admin.html` 里红色的用途、`ConstantsUi.js` 状态色）
- 本轮不做：任何数据逻辑、权限、拖拽、发布规则、文案；只改样式、页头结构和一处新增样式文件
- 当前线上：「Ops Board 测试」= v30；本轮改完发 **v31**

---

## 0. 主人已确认的四个决定（U13）

| # | 决定 | 取值 |
|---|---|---|
| 1 | 主色方案 | 页头 + 主按钮都用品牌红；逾期/风险/危险动作改用更深的砖红区分 |
| 2 | Logo 呈现 | 左侧「y.」圆形图标 + 「YAMI 亚米」字标，**保留**原「Ops × Tech 项目看板」字和 ENV 徽章 |
| 3 | 动效强度 | 中等：过渡 0.15s、条块/卡片悬停轻微抬升、logo 淡入、空状态插画轻微浮动；不做页面级扫光 |
| 4 | 改动范围 | 页头 + 主色 + 全站细节（按钮、标签页、卡片、周卡片、图例、空状态、加载、弹窗、表格） |

---

## 1. 配色规范（新增品牌 token）

放在 `css_main.html` 的 `:root`，与原有变量并列：

| 变量 | 值 | 用途 |
|---|---|---|
| `--brand` | `#e60012` | 亚米红：页头渐变右端、主按钮、选中标签下划线、focus 环 |
| `--brand-dark` | `#c00010` | 主按钮 hover/active |
| `--brand-tint` | `#fff2f3` | 本周列、当前周表头、选中底色 |
| `--brand-ink` | `#17171a` | 品牌黑：页头渐变左端、「YAMI 亚米」字标 |
| `--danger` | `#a61b1b` | **危险动作**文字/边框（删除、移除、清空），与品牌红拉开明度 |

- **不动的红**：`--red: #e5484d` 继续表示「逾期 / 风险 / 今天线 / 超载」，语义红与品牌红在色相和明度上都可区分，且不改变任何既有状态色（`ConstantsUi.js` 不改）。
- **不动的蓝**：`--blue` 保留给链接、访客角色等次级信息，避免整页只剩红色。

页头渐变：`linear-gradient(100deg, #17171a 0%, #4a0d12 46%, #e60012 100%)`，底部 2px 品牌红压边。

---

## 2. 页头（index.html + css_brand.html）

结构（保留全部现有 id，`js_main.renderHeader` 不用改）：

```
.brand
  ├ .brand-mark  → 内联 SVG：品牌红圆 + 白色「y.」（不用外部图片，沙箱内可见）
  ├ .brand-text
  │   ├ .brand-word  → YAMI 亚米（HTML 静态文字）
  │   └ h1#hdr-title → Ops × Tech 项目看板（仍是 h1，JS 照常写 textContent）
  └ .env-badge#hdr-env
```

- `.brand-mark`：40px 白色圆角底 + 内联 SVG，SVG 里「y.」用 `<text>` 画（logo 本身就是字母 y 加点），字体 `"Segoe UI", Arial`，`font-weight: 800`。
- 字标「YAMI」用 `letter-spacing: .18em` 全大写，字号 13px；「亚米」紧随其后，字号 12px。
- `#hdr-title` 降为 12px 副标题（`opacity: .85`），ENV 徽章保持白色半透明。
- 高度从 8px padding 调到 10px，给 logo 留空间；页头右侧（操作按钮、铃铛、访客、更新于、刷新）位置和顺序不变。

---

## 3. 按钮与交互色

| 位置 | 改动 |
|---|---|
| `.btn-primary` | 背景/边框改 `--brand`，hover `--brand-dark`；文案「保存中…」宽度仍由 `--btn-min-w` 兜住 |
| `.btn-danger` | 文字色改 `--danger`，hover 底色 `#fdf3f3` |
| `.tab.on`、`.seg button.on`、`.set-tab.on`、`.btn-max.on` | 强调色改 `--brand`（下划线/实心底） |
| `.btn:hover`、`.btn-header:hover` | 只加位移与阴影过渡，不改结构 |
| focus | 统一 `:focus-visible` 品牌红 35% 环，键盘操作更清楚（不改变原有 `outline: none` 的两处卡片焦点处理） |
| `.spinner`、`.js-refresh` 转圈 | 转圈主色改 `--brand` |

---

## 4. 全站细节

| # | 区域 | 改动 |
|---|---|---|
| 1 | 页面底色 | `--bg` 保持 `#f4f6fb`，`main` 顶部加一条 1px 极淡红分隔，衔接页头 |
| 2 | 标签页 | 选中项品牌红；hover 加 `--brand-tint` 背景；风险数字 `alert` 保持语义红 |
| 3 | 卡片 | `.card` 补 1px `#eceff5` 描边 + 保留阴影，圆角统一 12px |
| 4 | 周卡片 `.team-cell` | 当前周边框改 `--brand-tint`，hover 抬升 1px |
| 5 | 时间轴 | 当前周底色 `#fff1f1` 改 `--brand-tint`；选中条块外环改品牌红 30%；`.bg-plan` 计划窗口底色改品牌红 3% |
| 6 | 图例 | `.legend .sw.solid`、`.today-sw` 跟随新色值，不改变语义 |
| 7 | 空状态 `.tl-empty` | 加「y.」水印（data URI SVG，透明度 6%）+ 主文案加粗，轻微上下浮动动画 |
| 8 | 加载 | 骨架屏保留；loading 遮罩底色、spinner 品牌化 |
| 9 | 抽屉 / 弹窗 | `.drawer-head`、`.set-tab`、`.modal-actions` 的主按钮跟随品牌红；标题色仍 `--navy` |
| 10 | 表格 | `.plan-table th.cur`、`.risk-card h2 .n.alert` 改品牌浅底（文字仍用语义红） |
| 11 | 状态看板 | `.kcol h3` 底线保持状态色语义不变（本轮不动 `ConstantsUi.js`），只统一圆角与间距 |
| 12 | 窄屏 | 页头在 1280 和 1024 宽下不换行、logo 不挤压右侧操作区 |

---

## 5. 动效与可访问性

- 新增 `--ease: cubic-bezier(.2,.7,.3,1)`、`--t-fast: .15s`。
- 加过渡的元素：`.btn`、`.tab`、`.seg button`、`.kcard`、`.team-cell`、`.ld`、`.vis-item`、`.card`。
- 悬停抬升只用于可点击卡片（`.kcard`、`.team-cell`、`.ld`），`1px`，不作用于表格行。
- logo 与字标入场：`brand-in` 0.45s（透明度 0→1，位移 3px），只跑一次。
- 空状态水印：`float-soft` 3s 无限缓动。
- `@media (prefers-reduced-motion: reduce)` 关闭以上全部动画和过渡。

---

## 6. 文件与落点

| 文件 | 改动 |
|---|---|
| `src/css_main.html` | `:root` 新增 6 个 token；`.btn-primary`、`.tab.on`、`.seg button.on`、`.btn-max.on`、`.spinner`、图例、周底色改色；`.btn-danger` 见下 |
| `src/css_brand.html` | **新增**：页头品牌化、logo、字标、动效、空状态水印、focus 环、`prefers-reduced-motion`。在 `index.html` 里最后引入，便于统一覆盖 |
| `src/css_dialogs.html` | `.btn-danger` 改用 `--danger`；`.drawer-head` 渐变改品牌浅底 |
| `src/css_admin.html` | `.team-cell.cur`、`.hdr-bell .badge` 边框色跟随页头新色；`.ld:hover` 环改品牌红 |
| `src/css_ux3.html` | `.set-tab.on` 跟随品牌红 |
| `src/index.html` | 页头结构（logo + 字标 + 副标题）与新样式引入 |
| `src/js_main.html` | 不改（`#hdr-title` 保留，`renderHeader` 逻辑不动） |

- 不新增 JS 逻辑；所有中文注释 `@author William.He`。
- 文件行数：`css_main.html` 现约 300 行，新增约 15 行；`css_brand.html` 约 120 行，均在 800 行以内。

---

## 7. 验收（走查项）

1. 页头：logo 与「YAMI 亚米」清晰、原标题可见、ENV 徽章仍显示「测试」。
2. 主按钮（保存/添加/重新打开）为品牌红；危险按钮（删除/移除）为深砖红，两者同屏时可分辨。
3. 逾期条块、风险清单、今天线仍为语义红，与品牌红不混。
4. 时间轴、状态看板、风险清单、例会四个视图配色一致，无残留蓝渐变。
5. 标签页选中态、分段控件、最大化按钮选中态一致。
6. 抽屉、设置弹窗、新增表单、确认框的主按钮与页头同色。
7. 空状态水印与文案可见（清空筛选造空场景），加载态 spinner 为品牌红。
8. 动效存在但不干扰：悬停 0.15s、卡片抬升 1px、logo 只入场一次。
9. 最大化模式（隐藏页头）布局不受影响。
10. 1280 / 1024 宽下页头不换行、操作区不被挤压。
11. 截图逐张打开看：`rounds/round-4/screens/`。
12. 回归：拖动、冲突检测、权限提示、快照刷新、日历、延期、负载、邮件入口均无变化（纯样式改动，抽查不回归）。

---

## 8. 发布

`clasp push` → `clasp version "v31: 亚米品牌视觉与动效"` → `clasp deploy -i AKfycbxedk4Dl0KtwjfggtngjBr1E7lhkPPLC6-cpOYitJoMGZID91yxJtu8vuk_olkuAiKV-A -V <版本号>` → `clasp deployments` 确认。推送前先 clone 线上比对。

---

## 9. 执行中的调整（v31 → v32）

v31 发布后主人看实机截图反馈：「红色有点覆盖面积太大了吧，有点红色太多了，这个是内部使用的项目看板，能体现亚米 logo 和特色就好」。按真实使用者视角重估：看板是每天盯几小时的密集界面，红色应当只承担「品牌标识 / 主操作 / 语义告警」三种角色，其余交给中性色，否则长时间看会累、也会稀释逾期红的警示力。

v32 的收敛口径（覆盖第 1、3、4 节里偏红的部分）：

| 位置 | v31 | v32 |
|---|---|---|
| 页头底色 | 品牌黑 → 亚米红整条渐变 | 白底 + 顶部 3px 品牌红细条 + 1px 分隔线，文字墨色 |
| logo | 白色圆角芯片里放红圆 | 直接放品牌红圆「y.」（与亚米 PC 站一致），不加底板 |
| 页头文字 | 白色 | 墨色；副标题灰；「测试」徽章改琥珀（提示测试环境，不用红） |
| 页头按钮、铃铛 | 半透明白底、白色描边 | 白底 + 浅灰描边、墨色文字（与页内按钮同一套） |
| 分段控件、最大化选中 | 品牌红实底 | 深蓝 `--navy` 实底（选中态不需要用品牌红） |
| 主按钮（保存、添加、重新打开等） | 品牌红 | 保持品牌红 → **v36 按主人意见改回原来的蓝底**（红按钮观感不好） |
| 危险动作 | `--danger` 深砖红 | 不变 |
| 语义红 | `--red` 逾期/风险/今天线 | 不变 |

红色最终只出现在：logo、页头 3px 细条、当前标签下划线与文字、危险动作、逾期/风险/今天线。主按钮为原来的蓝色（v36）。

### 9.1 再一次调整（v32 → v33）：logo 改用官方文件

主人随后提供了亚米官方 logo 文件（横版 `Yami Logo.png` 5387×2137、竖版 `Yami Logo Stacked.png` 2141×2859，均为透明底 PNG），指出之前是我手画的 SVG「y.」，效果不好。v33 起：

- 从横版官方文件里裁出红色圆形图标（2137×2133 内容区），缩成 96×96 PNG（2.1 KB），转 base64 内联进 `css_brand.html` 的 `--logo-img`，**不引外链、不依赖 Drive**；
- 页头 `.brand-mark`（34px）与空状态 `.tl-empty::before`（20px）共用这一份；
- 文字部分仍用 HTML 的「YAMI 亚米 + Ops × Tech 项目看板」两层文字：横版 logo 里的字标整体缩到 34px 时中文只有几个像素、糊在一起，保留文字更清楚。

