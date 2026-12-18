# Round 17 实现记录（Gemini 网页版多 UI 走查 + 落地）

- 日期：2026-12-19
- 测试部署：@68 → **@73**
- 正式环境：未推，仍 v7 / @7

## 1. Gemini 网页版走查结论（摘要）

- 状态看板：彩色空列辨识度保留；空列呼吸感/内边距偏紧；卡片内标签行略拥挤；有卡列头与页面底色层次可加强。
- 时间轴：短条外侧标签与今天线；周卡片高负载警示色；网格周分隔线偏重（本轮未强改线条）。
- 风险清单：双栏表格右侧说明截断（最高优先）；绿色「0」胶囊与红色风险抢视觉；表格行高对齐。
- 例会：空状态三栏卡片空而重；矩阵 chip 留白偏紧；W1 本周列缺少极淡底色锚定。

完整 Gemini 回答保存在 `C:\Users\Willi\rounds\round-17\gemini-answer.txt`（含可直接交给 Trae 的提示词）；测试截图在 `C:\Users\Willi\rounds\round-17\shots\`（忽略不入库）。

## 2. 实际改动

1. `src/js_kanban.html`
   - 空列列头标题拆出编号：`1.` / `2.` 等放进 `.rail-num` span，其余文字保持文本节点；非空列结构不变。
2. `src/js_admin_load.html`
   - 超载风险卡增加 `overload` 类（`card risk-card overload`），便于独立设置列宽；无逻辑变化。
3. `src/js_meeting.html`
   - 无基线或空块时卡片增加 `is-empty-card` 类，用于轻量空态样式。
4. `src/css_main.html`
   - 竖排编号：`.kcol.is-empty h3 > span:first-child .rail-num { -webkit-text-combine: horizontal; text-combine-upright: all; }`，编号直立横排；中文继续竖排、Hold 整词旋转。
   - 空列：`padding: 10px 6px`；`.klist` `padding: 14px 4px 12px`、`border-width: 1px`、`border-radius: var(--radius-sm)`，保留状态色浅底/描边/顶条/白底虚线区/竖排彩色文字。
   - 看板卡片：标题 `margin: 4px 0 6px`，`.m` `line-height: 1.45`，`.tags` `margin-top: 8px`，人天胶囊 `white-space: nowrap`。
   - 风险清单：`.risk-summary .pill.ok` 降饱和（`--success-*` + 500 字重 + opacity .85）；`.risk-card table.grid` 改为 `table-layout: fixed; font-size: 12px;` 单元格 `box-sizing: border-box; padding: 6px 5px; line-height: 1.4;`；普通风险表列宽 `64 / auto / 92 / 74 / 68 / 190`，超载表 `88 / 116 / 150 / auto`，数据表 `150 / 100 / 30% / auto`，去掉风险表 last-child min-width；解决双栏 1440 下表格溢出/文字截断与孤字换行。
   - 例会：`.meeting-grid .card.is-empty-card` 改 `--surface-2` 底 + 虚线框 + 无阴影；`.plan-table th.cur` 加 `border-bottom: 2px solid var(--blue)`；W1 列 `td:nth-child(2)` 极淡蓝底 `rgba(58,111,216,.025)`；chip 原有 Token 样式保留。
   - 未改动：时间轴结构/条块层级/拖拽逻辑/所有事件与权限；状态看板彩色空列效果完整保留并更精致。

## 3. 浏览器实测（共用 playwright，1440×900）

- v69→v70 过程中发现并修正：风险表 `width` 未含 padding 导致溢出（补 `box-sizing: border-box`）；超载卡被误套 6 列宽度（加 `overload` 类 + 独立列宽）；说明列 184px 差 3px 孤字（调到 190px）。
- v73 实测：4 个风险表 `scrollWidth == clientWidth`（648/648），超载卡 648/648，数据表 1343/1343；表头 `headerOverlap: false`；说明文字单行（`textRects: [177]`）；控制台 `.error` 0；`rail-num` computed `text-combine: horizontal`，rect `16×12`。
- 截图（本地 `C:\Users\Willi\rounds\round-17\shots\`）：`kanban-check.png`（编号已直立）、`risk-check.png`、`risk-final.png` 等，已逐张 Read 查看。
- 测试数据基线未变化（displayed 16 / requirements 104 / closedDisplayed 2），未写入任何表格。
