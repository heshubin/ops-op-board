# Round 12 测试报告（UI 升级 P1：全局壳层与加载态）

- 日期：2026-12-18
- 测试环境：测试副本 `1Twq8bEj…` + 测试辅助表格 `1j2wSJ…` + 测试项目 v59 → **v60**（部署 @60）
- 正式环境：本轮**未推**，仍 v7 / @7
- 数据安全：P1 纯前端样式与页头/筛选模板改动，未调用任何写业务数据接口；未新增/修改测试行；测前浏览器状态与测试表保持基线 `displayed 16 / requirements 104 / closedDisplayed 2`，`testItems = []`。

## 1. 静态检查

- Node 编译 `src/` 全部脚本：`checked 70 bad 0`；`index.html` 包含 32 个 `include_`。
- CSS 包装标签与花括号平衡检查：`bad 0`（`css_main.html`、`css_brand.html`、`css_ux3.html` 等）。
- 推前拉取测试项目线上代码与本地哈希对比：仅本轮 10 个文件不同；推送后回读 v60 与本地 77 个文件哈希全部一致。

## 2. 1440 宽验收（`?v=59/60`）

浏览器实测（视口 1440×950）：

1. **页头**：高度 **52px** 单行；顶部品牌红细条已改 2px；页头文本顺序：`YAMI 亚米 | Ops × Tech 看板 | 测试 | CN 今天 12/18（五） | 周期 12/15–1/9 | ＋ 新增需求 | 日历 | 管理 ▾ | 铃铛 | William He 管理员 | 更新于 … | 刷新`。
2. **环境胶囊**：`#hdr-context` 可见，文本「CN 今天 12/18（五） · 周期 12/15–1/9」；`#hdr-meta.title = 中国时间，周二至周六对应美国周一至周五`（完整说明移入 Tooltip）。
3. **操作按钮分级**：
   - `＋ 新增需求`：class `btn btn-primary btn-header hdr-add`，背景 `rgb(58,111,216)`、文字白色、边框同蓝（主操作蓝实心）。
   - `日历`：白底描边次级（背景白、边框 `rgb(229,231,235)`）。
   - `管理 ▾`：默认收起；点击展开菜单「手动排序 / 批量处理终态 / 设置」（168×112px，`--shadow-md`）；点菜单外收起；按 Esc 收起；点击「设置」能打开设置弹窗（标题「设置」）并正常关闭——命令绑定与权限未变。
4. **Tab**：激活态文字与下划线均为主操作蓝 `rgb(58,111,216)`；普通计数胶囊灰底 `rgb(241,245,249)`；`风险清单 20` 保持红胶囊（`rgb(254,242,242)` / `rgb(185,28,28)`）；四个 Tab 逐个点击切换正常，例会隐藏筛选条。
5. **筛选栏**：白底卡片条（`margin: 12px 24px 0`、白底、1px 边框、`--shadow-xs`）；选择 Project Owner 非「全部」后，该标签加 `is-active`：背景 `rgb(239,246,255)`、边框 `rgb(191,219,254)`、文字蓝；右侧出现文字按钮「重置筛选」（透明底 / 蓝字），点击后恢复全部筛选、标签高亮消失、计数恢复；checkbox 勾选同样走 `is-active`（代码路径核对）。
6. **加载态**：调用 `setLoading(true)` 显示白底圆角卡片（14px 圆角、`--shadow-md`）+ 20px 蓝顶边 spinner + 「正在读取表格…」；`showSkeleton(true)` 时 `.sk-note` 为 flex + 12px 旋转圆圈（`animationName: spin`）；调用后已立即关闭，页面恢复正常。
7. **最大化**：进入 `body.tl-max` 后页头/Tab 隐藏，筛选条移入 `#view-timeline` 顶部且 `margin:0 / 透明 / 无边框 / 无阴影`；退出恢复 `margin: 12px 24px 0`。
8. **控制台**：测试页 0 errors（1 个已知 warning，与改动无关）。

走查截图（均已逐张打开查看）：

- `C:\Users\Willi\.playwright-mcp\walk-1440-timeline.png`（1440 时间轴页头+卡片筛选条）
- `C:\Users\Willi\.playwright-mcp\walk-1440-v60-menu.png`（1440 管理下拉展开）
- `C:\Users\Willi\.playwright-mcp\walk-1024-timeline.png`（1024 两行页头）

## 3. 1024 宽验收

浏览器实测（视口 1024×768，v59/v60）：

- 页头折两行：第一行品牌区（高 34px）+ 右侧按钮区（`rightTop=10`），第二行环境胶囊（`metaRowTop=50`），页头总高 **84px**，两行间距 8px；`scrollWidth = clientWidth = 1009`，无横向溢出。
- 筛选栏宽 961px 白底卡片，控件可换行；时间轴正常渲染。

## 4. 权限与角色显隐（v60 修正后）

在测试页面内临时替换 `OB.visitor.actions` 并重新调用 `renderHeaderActions()` 模拟三角色（不改服务端数据，模拟后已恢复管理员动作集）：

| 角色 | 可见按钮 | 管理下拉 | 第一条分隔线 |
|---|---|---|---|
| 管理员 | `＋ 新增需求`、`日历`、`管理 ▾`（菜单含手动排序 / 批量处理终态 / 设置） | 显示 | 显示 |
| 技术组 | `＋ 新增需求` | 不渲染（隐藏） | 显示（动作区非空） |
| 业务 | 无 | 不渲染 | `display: none`（动作区为空自动隐藏） |

说明：铃铛显隐由 `renderBell` 按登录角色决定，未改动；本次仅替换 actions 未替换 role，故模拟时铃铛状态不代表真实角色。

## 5. 回归与数据基线

- 拖拽、保存、冲突检测等后端/看板逻辑未改动；js 文件仅 `js_write.html`、`js_admin_panels.html`、`js_main.html`、`js_state.html` 改了页头渲染与筛选标签 class，未改数据计算/写回/权限判断。
- 页面刷新后 `OB.data.counts = { displayed: 16, closedDisplayed: 2, requirements: 104 }`，与 Round 11 清理后基线一致；筛选 `TEST|Round1[01]|6653|99001` 无命中；测试表未写入。
- 控制台 0 error。

## 6. 待确认

- 请主人在测试环境核对：`https://script.google.com/a/macros/yamibuy.com/s/AKfycbxedk4Dl0KtwjfggtngjBr1E7lhkPPLC6-cpOYitJoMGZID91yxJtu8vuk_olkuAiKV-A/exec?v=60`
- 核对通过后再推正式环境（预计 v8）并进入 P2（时间轴与状态看板）。
