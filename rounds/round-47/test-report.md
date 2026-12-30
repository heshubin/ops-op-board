# Round 47 测试报告

## 静态检查与单元测试

执行：`node rounds\round-47\scripts\test_add_buffer.js`

结果：**10 项全部 PASS**：

1. 新增「+缓冲」文案常量。
2. 新增 `BUFFER_ADD` 角色与 `bufadd:` 前缀。
3. 工作条结束次日生成一天宽手柄。
4. 按人、按需求两种视图都加入手柄。
5. 缓冲刷新时同步手柄显隐。
6. 手柄可横拖且悬停选中按 `EDIT_ETA` 放行。
7. 拖动入口路由到 `onAddBufferMove`。
8. 加缓冲一次 `apiSaveDrawer` 保存同时写明细与 ETA。
9. 失败时恢复默认条/明细/发布日快照。
10. 手柄样式为虚线小框且隐藏左右改宽手柄。

源码语法检查通过（`index.html` 含 GAS 模板不参与 `new Function` 校验，其余脚本通过）。改动 5 个文件的行数：`ConstantsUiWrite.js` 102、`js_timeline_items.html` 659、`js_schedule_edit.html` 759、`css_main.html` 650；`js_timeline.html` 863 行（修改前 852，既有历史超 800 行，本轮新增 11 行）。

## 测试环境部署与备份

- 测试前先克隆线上测试项目与本地对比：仅本轮 5 个文件有差异（其余同名文件一致），无其他漂移。
- 测试项目推送 → 创建 **v132** → 固定测试部署更新为 **@132**；正式项目未推送，仍 **v12 @12**。
- 测试前备份：
  - 测试副本 `1MWxi4xFarMpjaYHl0xqyt-RifLs2BLiDssYCrfgwOZg`（R47 备份 测试副本 2026-12-31）
  - 测试辅助表格 `1OlWMxQwED_UuOLESjl2RxX-kYNVjvrXk9SpNuEvZRVM`（R47 备份 测试辅助表格 2026-12-31）
- 基线：测试副本 OP List 最后有效行 111（编号 6652）；Closed OP 最后有效行 490（编号 849）；测试辅助表格排期明细 6 行（含表头，数据 843/801/854 及两行空排期占位）；配置页 A1:J20 共 20 行；变更日志最后有效行 448。

## 浏览器实测（测试部署 @132）

测试页：`https://script.google.com/a/macros/yamibuy.com/s/AKfycbxedk4Dl0KtwjfggtngjBr1E7lhkPPLC6-cpOYitJoMGZID91yxJtu8vuk_olkuAiKV-A/exec?v=132`。

### 测试数据

通过「新增需求」新建一条 `[TEST]` 行：

- 编号 `6653`，条目 id `L112`，名称 `[TEST] R47缓冲手柄`
- 状态 `5.测试中`，Project Owner `Claire`，Tech Owner `William`，人天 `0.5`，预计发布 `2026-12-30`
- 初始无排期明细（默认条，等价于 OP-39244 场景）

### 拖动「+缓冲」到 1 月 5 日

- 页面打开时默认没有滚动到 William He 泳道；先把左侧纵向滚动面板滚到该行，待 L112 行渲染后操作，避免把误点当成功能无效（第一次误拖到空白处没有写任何数据）。
- 拖动前：L112 是 12/30 的短工作条，右侧出现一天宽虚线手柄「+缓冲」；其他可加缓冲需求也显示同样手柄。截图 `r47-before-drag.png` 已查看。
- 把 L112 的「+缓冲」从 12/30 右侧拖到 1/5 松手。
- 松手后约 0.8 秒中间态（本地即时预览已生效、保存中）：
  - `LOCAL_SAVING = ['L112']`
  - `hasDetails = true`，`details = [{person:'William', start:'2026-12-30', end:'2026-12-30', days:0.5}]`
  - `eta = '2026-12-30'`、`etaUpdated = '2027-01-05'`、`effectiveEta = '2027-01-05'`
  - `buffer = {start:'2026-12-31', end:'2027-01-05', workdays:4, lane:'lane:person:william.he@yamibuy.com'}`
  - 工作段仍为 `12/30–12/30`、`0.5` 天，没有被拉到 1/5
- 约 9.8 秒后最终态：
  - 服务端刷新完成，`LOCAL_SAVING = []`
  - 数据与中间态一致（明细、etaUpdated、buffer 持久化）
  - 页面右下 toast：「已添加发布缓冲，发布日至 1/5」
- 截图确认（逐张 Read）：
  - `r47-row-buffer.png`：滚到 William He 泳道，L112 显示 12/30 短工作条 + 12/31–1/5 灰蓝斜纹「缓冲 4 天」条。
  - `r47-byreq.png`：悬停提示显示明细「12/31–1/5 · 4 个工作日 · 不计入投入」，并可看到工作条的 OP/名称仍留在 12/30 附近。
- 浏览器控制台全程 0 error（1 条既有环境 warning）。
- 按需求视图未切换成功（按钮点击未命中），以按人视图和悬停提示为准；该视图的手柄生成已有静态断言覆盖。

## 清理与一致性核对

测试后立即清理：

1. 删除测试副本 `OP List` 第 112 行（`[TEST] R47缓冲手柄`，编号 6653）。
2. 删除测试辅助表格 `排期明细` 第 7 行（编号 6653，William 12/30–12/30 0.5 天）。
3. 清空 `变更日志` A449:H453（本轮新增 5 行：编号、新增需求、排期明细、计划开始、更新发布时间），保留基线 448 行。
4. 还原 `配置!J8` 编号计数器 6653 → 6652。

复核结果（只读比对）：

- OP List：当前 111 行，与 R47 备份逐行比对 **0 行差异**。
- 配置页 A1:J20：与备份 **0 行差异**（William 管理员、编号计数器 6652、参数行不变）。
- 排期明细：当前 6 行，与备份 **0 行差异**。
- 变更日志：A440:H470 只余到 448 行的基线内容，449 行起为空。
- Closed OP：第 490 行仍为编号 849，与测试前读取一致；本轮未触碰。
- 刷新测试看板：条目数 15，`[TEST] R47` 不再出现，控制台 0 error。
- 全程未读写正式表、正式辅助表格，未保存/清空例会基线，未触发发邮件；正式环境仍 **v12 @12**。

## 产物与截图

本轮截图位于临时目录 `C:\Users\Willi\AppData\Local\Temp\r47-shots\`（未纳入仓库），已逐张用 Read 查看：

- `r47-before-drag.png`：拖动前多个需求右侧的「+缓冲」虚线手柄。
- `r47-optimistic.png`：拖动松手后本地即时预览/保存中状态。
- `r47-after-drag.png`：保存完成后的 toast 提示。
- `r47-row-buffer.png`：滚到 William He 泳道后的短工作条 + 4 天缓冲条。
- `r47-byreq.png`：L112 悬停提示与工作条/缓冲条。

仓库内产物：`rounds/round-47/plan.md`、`impl-log.md`、`test-report.md`、`review.md`、`scripts/test_add_buffer.js`。
