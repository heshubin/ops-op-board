# Round 47 实现记录

## 背景与方案

OP-39244 这类只有预计发布 + 人天的默认条没有排期明细，因此不显示发布缓冲期。原操作需要先把需求条右端拖到发布日、再把非缓冲工作条拖回原结束日，要拖两次；在详情里改「预计发布」又会把默认条整体拉到发布日，仍要再拖回来。

主人选择「时间轴增加加缓冲入口」：在工作条最晚结束日右侧提供一天宽的虚线手柄「+缓冲」，向右拖到发布日松手，就保持原工作条并直接生成缓冲期，一次完成。详情里的「预计发布」字段保持原行为不变。

## 改动文件

- `src/ConstantsUiWrite.js`
  - 新增手柄文案：`BUFFER_ADD_LABEL`（「+缓冲」）、`BUFFER_ADD_TIP`、`BUFFER_ADD_HINT`、`BUFFER_ADD_AFTER_END`、`BUFFER_ADD_DONE`。
- `src/js_timeline_items.html`
  - `TL_ROLE` 新增 `BUFFER_ADD: 'buffer-add'`，`TL_ID` 新增 `BUFFER_ADD: 'bufadd:'`。
  - 新增 `workEndSegment(item)`：找 `item.segments` 里 `kind === RANGE` 且 `end` 最晚的工作段。
  - 新增 `canAddBufferFor(item)`：未关闭、有编号、还没有缓冲期、有工作段，并且有 `EDIT_ETA` 权限；没有排期明细时还要求 `EDIT_SCHEDULE`。
  - 新增 `addBufferStartDay(workEndIso)`：从工作条结束次日开始，遇到默认隐藏的周日/周一且未勾「显示全部日期」时顺延到可见日。
  - 新增 `bufferAddVisItem(item, opts)`：一天宽的 `RANGE` 虚拟条（`start=day, end=addDays(day,1)`，`role=BUFFER_ADD`，`className='buf-add req-'+item.id`）。
  - `refreshBufferVis(item)`：刷新缓冲时先移除旧的 `BUFFER` 和 `BUFFER_ADD`；有缓冲按原逻辑画缓冲段，无缓冲但可加缓冲时补画「+缓冲」手柄并标记可拖。按人模式挂在最后工作段所在泳道，按需求模式挂在父行。
  - `buildPersonData`、`parentRowItems` 两种视图都兼容生成「+缓冲」条目；`itemTemplate` 为手柄渲染 `.buf-add-txt` 文字。
- `src/js_timeline.html`
  - `selectDraggableOnHover`、`restoreHoverSelection` 把 `BUFFER_ADD` 和原缓冲条一样按 `EDIT_ETA` 权限放行。
  - `markDraggableItems` 为 `BUFFER_ADD` 设置 `BUFFER_DRAG_EDITABLE`（只允许横向改时间，不换泳道、不删除）。
  - `onTimelineClick` 点击手柄时不弹小卡片，toast 提示「向右拖动『+缓冲』到发布日，一次生成缓冲期」。
- `src/js_schedule_edit.html`
  - `onSegmentMove` 识别 `BUFFER_ADD` 并路由到新增的 `onAddBufferMove`。
  - `onAddBufferMove`：
    - 目标日期取 `dateToIso(vis.start)`（一天宽手柄起点即发布日）；不晚于工作条结束日则拒绝并提示；等于当前有效发布日提示位置没有变化；
    - 本地先更新：无排期明细则用 `rowsFromItem` 把默认条固化成排期明细并校验人员/起止；本地保持原 ETA 不变，按 Q2 语义更新 `etaUpdated` / `eta`，重算缓冲、渲染即时预览；
    - 同一次 `apiSaveDrawer` 请求同时提交排期明细（如需要）和 ETA 字段变更，`manualRelease` 语义下服务端跳过排期同步 ETA，避免发布日被改回；
    - 成功：若有返回 schedule 则应用（删除 `release` 字段避免覆盖本地刚写好的 N/O），结束保存态、toast「已添加发布缓冲，发布日至 …」、静默刷新；
    - 失败：恢复 `snapshotForAddBuffer` 记录的默认条/明细/版本/人天/Tech Owner/计划开始/ETA/缓冲快照，提示写入失败。
  - 新增 `snapshotForAddBuffer`、`restoreAddBufferSnapshot`、`saveAddBufferQuiet`。
- `src/css_main.html`
  - 新增 `.vis-item.buf-add` 虚线小框样式、文字/悬停色，隐藏左右改宽手柄，只保留中间 `ew-resize` 拖动。

## 行为约定

- 可加手柄条件：未关闭、有编号、当前没有缓冲期、存在工作段（`RANGE`）；权限至少 `EDIT_ETA`，无明细时还要 `EDIT_SCHEDULE`。业务角色没有 `EDIT_ETA`，不显示手柄。
- 拖到发布日后：工作条保持原结束日不变，后面出现灰蓝斜纹缓冲期（工作日按 `buildReleaseBuffer_` 规则计算，不计投入/负载）；已有缓冲期的需求继续使用原缓冲条右端拖拽，不显示「+缓冲」。
- 无排期明细的默认条（如 OP-39244）第一次加缓冲会自动固化为一条排期明细（人员 = 当前 Tech Owner，起止/天数取默认条），所以再刷新仍能稳定显示缓冲。
- 本地即时更新，后台一次保存；失败回滚到拖动前快照；保存后只保留本次改动并静默刷新。
- 没有改后端、接口、表格结构或 OAuth 权限；没有改详情「预计发布」保存规则。

## 文件规模与语法

- 改动 5 个前端文件：`ConstantsUiWrite.js` 102 行、`js_timeline_items.html` 659 行、`js_schedule_edit.html` 759 行、`css_main.html` 650 行，均在 800 行内；`js_timeline.html` 863 行（修改前 852 行，既有历史超限，本轮新增 11 行）。
- 本轮新增/修改函数均不超过 120 行；关键逻辑已写中文注释，`@author` 沿用 William.He。
- 全部脚本语法检查通过；静态单测 10 项全部 PASS。

## 测试部署

- 测试项目推送后创建 **v132**，固定测试部署更新为 **@132**（`clasp -P .clasp.json deployments` 已确认）。
- 正式项目未推送，仍为 **v12 @12**；正式表、正式辅助表格均未读写。
