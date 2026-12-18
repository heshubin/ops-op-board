# Round 12 实现记录（UI 升级 P1：全局壳层与加载态）

- 日期：2026-12-18
- 范围：严格按 `rounds/round-8/ui-refresh-proposal.md` §5.1 / §6 P1 / §8 / §9；不改后端 `.js`、数据写回、权限模型与 P2 及之后的内容。

## 1. 页头（P1-1）

- `src/index.html`：`.hdr-meta` 改为 `#hdr-meta` + `#hdr-context` 胶囊（内含 `#hdr-today`、`#hdr-cycle`），移除常驻长文案节点 `#hdr-subtitle`；`.hdr-actions` 由 `span` 改 `div`（内嵌「管理 ▾」下拉容器）；右侧在动作区、铃铛/用户、更新时间/刷新之间加两条 `.hdr-divider` 1px 竖向分隔线；加载遮罩改为 `.loading-box` 包裹 spinner + 文案。
- `src/css_main.html`：
  - `.topbar` 保持约 52px 单行、白底、`--shadow-xs`，顶部品牌红细条 3px → **2px**。
  - 左侧品牌区不变；`.env-badge` 改圆角胶囊 + warning 语义 Token。
  - 中部 `.hdr-context` 轻量胶囊（`--surface-2` 底 + `--border-subtle` 边 + 圆角 full），两段之间用 `·` 分隔，`cursor: help`。
  - 右侧主次按钮：`.hdr-add` 蓝色实心主按钮（`--blue` / hover `--blue-strong` / 白字）；`.btn-header` 白底描边次级；`管理 ▾` 下拉 `.hdr-manage` + `.hdr-menu`（`--z-dropdown` / `--shadow-md` / 168px 最小宽），菜单项 `.hdr-menu-item` hover `--surface-3`。
  - `.hdr-divider` 1px × 18px `--border`；`.hdr-actions:empty + .hdr-divider` 隐藏首分隔线。
- `src/js_main.html`：`renderHeader` 不再写 `#hdr-subtitle`，改为把 `OB.boot.subtitle`（完整中美工作日说明）写入 `#hdr-meta.title`；`#hdr-today` 文案变为 `CN 今天 12/18（五）`，`#hdr-cycle` 保持 `周期 12/15–1/9`；无数据时隐藏 `#hdr-context`。
- `src/js_write.html`：
  - 重写 `renderHeaderActions`：`+ 新增需求` 用 `headerButton_` 生成蓝色主按钮；`手动排序`、`批量处理终态` 收进 `管理 ▾` 下拉（`headerManageWrap_` / `appendHeaderMenuAction_` / `setHeaderMenuOpen_` / `syncHeaderManage_` / `bindHeaderMenuOutside_`）。
  - 点击外部或 Esc 关闭菜单；`aria-haspopup="menu"` / `aria-expanded` / `role="menu"` / `role="menuitem"`。
  - `hasHeaderManageActions_()`：只有当前角色具备 `SORT_NOW` / `BATCH_TERMINAL` / `EDIT_CONFIG` 之一才创建「管理 ▾」；业务等无管理动作角色不渲染下拉与多余分隔线。
  - 权限显隐与点击处理函数保持不变（`openAddForm`、`runSortNow`、`runBatchTerminal`）。
- `src/js_admin_panels.html`：`renderHeaderActions` 改为调用基类后，`日历` 作为白底描边次级按钮插到「管理 ▾」前；`设置` 通过 `appendHeaderMenuAction_` 追加进「管理 ▾」；最后 `renderBell()`。
- `src/ConstantsUiWrite.js`：新增 `MANAGE: '管理 ▾'`。
- `src/css_brand.html`：`.tab:hover` 由 `--brand-tint` 改 `--blue-soft`；≤1180 折两行行距 6px → 8px。

## 2. 视图 Tab（P1-2）

- `src/css_main.html`：`.tabs` 上内边距 6→4px；`.tab` 下边框 3px→2px、加顶部圆角；`.tab.on` 文字与下边框由 `--brand` 改 `--blue`；常规 `.count` 用 `--surface-3` + `--text-3`；`.count.alert` 保持 `--danger-bg` + `--danger-text`。
- `src/css_ux3.html`：设置弹窗 `.set-tab.on` 同步由品牌红改 `--blue`（清理残留红蓝冲突）。

## 3. 筛选栏（P1-3）

- `src/css_main.html`：`.filterbar` 改为白底卡片条：`margin: 12px 24px 0`、`padding: 7px 12px`、`--surface` 底、1px `--border`、`--radius-md`、`--shadow-xs`；最大化模式下 `body.tl-max #view-timeline > .filterbar` 重置 `margin/padding/background/border/shadow` 保持透明贴顶。
- 控件：`label` 12px `--text-2`、统一透明 1px 边框 + 内边距避免激活时抖动；`select` 高 30px、`--radius-sm`、`--border`；checkbox 14px、`accent-color: var(--blue)`。
- 激活态：`.filterbar label.is-active` 使用 `--blue-soft` + `--blue-border` + `--blue`；`.filterbar .filter-reset` 轻量文字按钮（透明底、`--blue`、hover 浅蓝）。
- `src/js_state.html`：`selectField` 非「全部」时给 `label` 加 `is-active`；`checkField` 勾选时给 `label` 加 `is-active`；清除筛选按钮由 `.btn.btn-small` 改为 `.filter-reset`。
- `src/ConstantsUi.js`：`FILTER_CLEAR` 文案由「清除筛选」改为「重置筛选」。

## 4. 加载态（P1-4）

- `src/css_main.html`：
  - `.loading-mask` 半透明冷灰遮罩 + `backdrop-filter: blur(2px)`、`z-index: var(--z-modal)`；`.loading-box` 白底卡片（`--radius-lg`、`--shadow-md`、13px 文案）；`.spinner` 20px、主操作蓝顶边。
  - `.sk-note` flex 居中 + `::before` 12px 纯 CSS 旋转圆环，文案仍为「正在读取表格…」；原有 `.sk-block` 呼吸骨架保留。
  - `prefers-reduced-motion: reduce` 下关闭 `.sk-block`、`.sk-note::before`、`.spinner` 动画。

## 5. 部署与回读（测试环境）

- 静态检查：Node 编译 `src/` 全部脚本 `checked 70 bad 0`；`<style>` 标签/花括号平衡；`index.html` 32 个 `include_` 完整。
- 推前拉取测试项目线上代码对比：与本地差异仅本轮 10 个文件（预期）。
- 测试推送 → 创建 **v59** → 更新测试部署 `AKfycbxedk4...` @59；回读测试项目哈希与本地一致。
- 浏览器验证发现：业务/技术等无管理动作的角色，若仍创建隐藏 `.hdr-manage` 节点，`hdr-actions` 不为空，会多显示一条左侧分隔线。修正 `hasHeaderManageActions_()` 并在 `index.html` 将 `.hdr-actions` 改为 `div` 后推送 **v60**，测试部署 @60；回读一致。
- 正式环境本轮未推（仍 v7 / @7），等主人核对测试 @60 后确认。
