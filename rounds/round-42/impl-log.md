# Round 42 实现记录

## 改动文件

| 文件 | 改动 |
|---|---|
| `src/js_kanban.html` | `renderKanban` 对状态列统一调用 `enableDrag(dropZone, !!col.kind)`；`enableDrag(zone, canDrop)` 使用 `group: { name: 'kanban', put: !!canDrop }`，仅 `canDrop` 列绑定 `dragover` 高亮。「未填状态」列为可拖出、不可拖入。 |
| `src/Constants.js` | `RISK_KEYS` 增加 `STATUS_INVALID: 'STATUS_INVALID'`（位于 `NO_PRIORITY` 后）。 |
| `src/ConstantsUi.js` | `uiRiskTexts_` 增加 `STATUS_INVALID` 标题/提示、`STATUS_EMPTY='状态为空'`、`STATUS_UNKNOWN='无法识别'`；更新 `RISK_HINT` 说明状态未填/不准确统计全部 OP List 需求且不受筛选影响。 |
| `src/BoardData.js` | `buildBoardBase_` / `Mail.js` / `Maintenance.js` 调用 `buildRisks_(displayed, ctx, board.opItems)`；`buildRisks_` 对 `isInvalidStatusItem_`（`STATUS_KIND.NONE` / `STATUS_KIND.UNKNOWN`）记录 `STATUS_INVALID` 风险（显示范围内 + 全部 OP List 中未显示的）；未显示条目在 `risk.item` 附带 `riskItemSnapshot_` 精简快照；新增 `isInvalidStatusItem_`、`invalidStatusRisk_`、`riskItemSnapshot_`。 |
| `src/js_risk.html` | 风险 key 列表加入 `STATUS_INVALID`；该组与 `OVERLOAD` 一样不按 `visibleIds` 过滤；`riskCard` 支持 `OB.itemsById[risk.itemId] || risk.item`；`riskDetail` 返回「状态为空」或「无法识别：xxx」；更新文件头与 `renderRisk` 注释。 |
| `src/Maintenance.js` | `describeRisk_` 兼容 `risk.item` 快照，并在输出中剔除 `item` 字段。 |
| `src/js_timeline_items.html` | `groupTemplate` 对 `TL_GROUP.CHILD` 和需求父行调用新增的 `bindGroupLabelClick_(node, item)`：单击 `openItemCard(item.id, null, clientX, clientY)`，双击 `closeItemCard(); openDrawer(item.id)`；事件 `stopPropagation`，点在 `<a>`（OP 链接）上不拦截。 |
| `src/css_main.html` | `.grp.is-clickable { cursor: pointer; }`、`.grp.is-clickable:hover .rname { color: var(--blue); }`。 |

## 关键行为

- 状态看板「未填状态」列拖到任意真实状态列：`saveField` 传 `oldValue=''`、`newValue=目标状态文本`；拖入「未填状态」列被 Sortable `put:false` 拒绝，不会产生空状态。
- 风险清单：
  - 显示范围内未填/无法识别状态条目写入条目 `risks`，Kanban 卡片显示「状态未填或不准确」风险标签。
  - 未显示但状态不准确的 OP List 条目仍进入 `STATUS_INVALID` 组（带 `risk.item` 快照），风险总数和 tab 角标一并统计。
  - 旧快照没有该 key 时前端按空数组兜底，快照过期重建后自动出现。
- 时间轴「按需求」：
  - 所有需求行（父行与人员子行）左侧 `.grp` 带 `is-clickable`；已归档需求与未填状态空行可直接从左侧标签打开。
  - OP 号链接 `<a>` 点击仍走原链接，不弹出卡片。
  - 单击打开小卡片、双击打开详情，与原条块交互一致。

## 版本

- 测试项目 `1T__...`：`v124`、`v125` 同一份代码（第一次 `clasp version` 因沙箱 .clasprc 写失败但实际已创建，重试再建 v125）；测试部署固定 ID 更新到 **@125**。正式环境未推送。
