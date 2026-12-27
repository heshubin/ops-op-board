# Round 42 测试报告（测试部署 @125）

- 日期：2026-12-27；环境：测试部署 `AKfycbxedk4Dl0KtwjfggtngjBr1E7lhkPPLC6-cpOYitJoMGZID91yxJtu8vuk_olkuAiKV-A` @125（只读页面；浏览器验证用内存注入合成条目，**未写测试表、未写正式表**）。
- 截图已逐张打开查看：`C:\Users\Willi\rounds\round-42\shots\r42-kanban.png`、`r42-risk.png`、`r42-timeline-card.png`。
- 静态检查：`node C:\Users\Willi\AppData\Local\Temp\check-ops-p1.js` → `checked 80 bad 0`、`index include count: 44`。

## 1. 状态看板未填状态可拖出

在测试页向 `OB.data.items / itemsById` 注入合成条目（`status=''`、`statusKind=NONE`、`number='T-R42-3'`），用 Playwright `page.mouse` 实际拖动（临时 stub `saveField` 记录入参并 resolve，不写表）：

- 「未填状态」列卡片拖到「1.需求中」列：
  - `saveField` 收到 `{ number: 'T-R42-3', key: 'STATUS', oldV: '', newV: '1.需求中' }`；条目 `status` 变 `1.需求中`、`statusKind: REQUIREMENT`；卡片落到目标列。
  - 点开卡片：`#drawer` 打开，状态 `<select>` `disabled=false`、`value=''`、10 个选项（未填状态 + 9 个状态），可直接在详情里修改。
- 反向：Hold 卡片（`9.Hold`）拖向「未填状态」列被拒绝：`saved=[]`、`status` 仍 `9.Hold`、卡片仍在 HOLD 列（Sortable `put:false` 生效）。
- 首次 Playwright `dragTo` 未能触发 Sortable，改用真实鼠标移动序列后通过；非产品问题。

## 2. 风险清单状态未填或不准确

### 客户端渲染（内存注入）

注入 `OB.data.risks.STATUS_INVALID` 两条：

| 来源 | 编号 | 状态 | 渲染结果 |
|---|---|---|---|
| 显示范围内（`OB.itemsById`） | T-R42-1 | 空（NONE） | `OP-41766 测试未填状态需求 … 未填状态 状态为空` |
| 隐藏（只有 `risk.item` 快照） | T-R42-2 | 进行中（UNKNOWN） | `OP-41767 隐藏的乱写状态需求 … 进行中 无法识别：进行中` |

- 风险清单出现卡片「状态未填或不准确 2」，2 行均正确显示；风险 tab 角标由 19 → 21；无其它组受影响。
- 截图 `r42-risk.png` 确认标题、2 行明细、状态胶囊与整体布局正常。

### 服务端生成（Node VM 自检）

`rounds/round-42/scripts/test_build_risks.js` 加载 `Constants.js` + `BoardData.js`：

- 显示范围内空白状态、乱写状态各生成 1 条 `STATUS_INVALID` 并写入条目 `risks`；正常状态条目不生成。
- 未显示但空白状态条目也生成风险并带 `risk.item` 快照（`number='102'`）。
- 汇总 `count=3`、`hiddenHasSnapshot=true`，脚本 exit 0。

## 3. 时间轴「按需求」左侧标签可点击

- 在测试页切到「按需求」视图：`#timeline .vis-label .grp.is-clickable` 共 **27 / 27**，全部需求标签可点。
- 点击首个已归档需求标签（`OP-41460 6.已完成 LA 拣货路线`）：
  - 单击：出现 `.item-card` 小卡片（含 OP/状态/名称/负责人/日期）。
  - 双击：`#drawer` 打开，标题为「OP-41460 6.已完成 LA 拣货路线」，显示关闭需求详情（只读）。
- 截图 `r42-timeline-card.png` 确认已归档项左侧标签点击后小卡片位置与样式正常（卡片贴近点击点、未遮住标签）。
- 原条块单击/双击逻辑未改动；标签内 `<a>` OP 链接在 `bindGroupLabelClick_` 中被跳过，保留跳转。

## 4. 回归

- 测试页 Console 0 error（Playwright 记录）。
- 既有时间轴、状态看板、风险清单数据未写入表格；测试/正式表行数、基线、邮件未受影响。
- 未测点：真实生产表 OP-41766 数据未改动，待主人刷新测试/正式部署后核对。
