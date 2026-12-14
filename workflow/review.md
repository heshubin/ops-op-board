# 收敛审查（第二轮）：Ops × Tech 项目看板（D1–D23，FEAT-003/004/005）
- 审查人：独立审查 agent。没有重跑验证，没有写测试副本或正式表。
- 读过：设计文档、decision-traceability.md（含第二轮）、FEAT-003/004/005 findings 与 JSON、src/（js_admin_viewfix.html 全文、文件行数、密钥与正式表 ID 检索）、上一轮 review.json。
- 结论：**APPROVED**。上一轮的 R1、R2、R3 已有新证据关闭，没有新的阻塞缺口。

## 1. 上一轮三项阻塞的复核
| 项 | 复核结果 |
|---|---|
| R1 时间轴叠压、标签被裁 | 打开 `round2/R1-8w.png`、`R1-quarter.png`、`R1-week-1208-with-workday-col.png`、`R1-week-1215-with-holiday.png`。Chris 泳道的「负载90%黄」条块文字完整，没有「放假」「Perry」压在上面；Luke 泳道左缘不再有「日」「工作日」残片，「开发逾期 2 个工作日」随旗标显示在文字后面（8 周图）；12/13 周日上班列单独一列，无文字压条块；12/22–23 斜纹无文字。日历例外改写在图例后（放假、调休上班、加班 12/7 Perry、请假 12/9 Luke、待定 1/1）。源码 `js_admin_viewfix.html` 与描述一致（隐藏 `.bg-label`、`pinPointLabels`、`hideEndedBeforeWindow`），无魔法数字（`POINT_LABEL_GAP_PX` 有常量）。通过。 |
| R2 digestTick 定时运行 | 对照表 D23 已补：07:43:31Z `digestTick` 自动 COMPLETED（2.6 秒），前后无手动调用，06:55Z 重装后的小时触发器。我不能重查 Apps Script 执行记录，按记录采信；时间、耗时、判断依据写得具体，且与「该时刻不是周二 9 点所以未发信」一致。通过。 |
| R3 截图描述不符 | `round2/R3-conflict.png`：抽屉确认截止 2026/12/04（别人写入的值）、卡片也是 12/4，加载圈已消失。`round2/R3-role-biz-header.png`：页头只有「William He 业务」和刷新，无新增、排序、批量、日历、设置、铃铛。FEAT-004 findings 第 3、11 条已更正。通过。 |

## 2. 必查覆盖
| 要求 | 判断 | 依据 |
|---|---|---|
| 看板、表格两个入口新增双向同步 | 通过 | 861 看板入口、862/873 表格入口，同一计数器 849→862，日志第 34–36、49–51 行；`F4-sheet-sync-01.png` 的待排期里有表格入口新增的需求 |
| 写回冲突检测 | 通过 | `R3-conflict.png` 加 O19/M16 读数，表格值保留，界面刷新 |
| 管理员/技术/业务权限 | 通过 | 越权接口 FORBIDDEN 且无日志；`F4-role-tech-01`、`R3-role-biz-header`、`F5-bell-tech-hidden` |
| 多人排期明细 | 通过 | `F4-details-01.png`：860 Jun 10 / Luke 5 / Nikki 3，合计 18，Tech Owner `Jun/Luke/Nikki` |
| 工作日历五类 | 通过 | `F5-calendar-01/02.png`、`R1-*.png`：放假斜纹、12/13 上班列、12/7 Perry 加班列（8 周图可见橙色列）、Luke 请假（负载 125% 与 4 天可用一致）、1/1 表头「1?」 |
| 确认逾期顺延、管理员修改 | 通过 | 871：P25=12/12，再跑不叠加，final；`F5-delay-override-02.png` 抽屉显示「已自动顺延 1 个工作日」「已人工调整：外部依赖 · 1 · 原因 · 修改人」 |
| 负载与 20% 预留 | 通过 | `F5-squeeze-01.png`：可用 6、排期 8、133%、Adhoc 3 / 预留 1.2、挤出 P10 868，与手算一致 |
| 固定产能与临时投入 | 通过 | 汇总卡「固定产能 29.7/25（119%）」「临时投入 4 天（James Wu）」，William 不在内 |
| 邮件频率设置并收到邮件 | 通过 | 设置面板（`F5-settings-01.png`）；Gmail 两封汇总 id 1a23063258f9b25d、1a23063c1b0d05ac，收件人仅 william.he@yamibuy.com；同时段 already-sent、关闭后 off |
| 时间轴滚动、缩放、越界标记 | 通过 | 2/4/8 周与季度截图、「◀ 11/26 起」「12/17 ▶」 |
| 风险清单「缺人天或缺计划开始」 | 通过 | `F3-risk-01.png` 13 条，每条写缺哪项、负载是否计入 |

## 3. 工作区规则
- 文件：最长 Constants.js 548 行（SheetModel 414、js_timeline 482），均小于 800。
- 函数：上一轮扫描最长 57 行；本轮新增函数都在 20 行内。
- 魔法数字：新增代码无裸数字。
- 密钥：src 检索无密码、私钥。唯一的正式表 ID 在 Constants.js 第 17 行，仅作为 `assertNotProduction_` 守卫的比较值；部署 URL 在 ConstantsP4.js 第 216 行，不是密钥。
- 正式表：没有发现对正式表的读写，findings 与源码一致。

## 4. 截图查看
本轮逐张打开：round2 的 R1-8w、R1-quarter、R1-week-1208、R1-week-1215、R3-conflict、R3-role-biz-header、F3-zoom-8w-06；FEAT-005 的 F5-calendar-01/02、squeeze、settings、delay-override-02、load-01；FEAT-003 的 risk-01；FEAT-004 的 sheet-sync、details。其余截图上一轮已逐张看过，本轮不影响结论的部分未重复打开。显示正确、布局基本整齐，没有文字叠压。

## 5. 非阻塞记录
- `F5-settings-01.png` 拍在 13:31，显示的是「每天 14 点、还没有发送过」，不是对照表 D23 写的「最终设置每周、周二、9 点」。最终设置有 `apiSaveSettings` 返回值作证据，不影响结论；对照表该句应改成引用 API 返回而不是这张截图。
- `R3-conflict.png` 里 861 的人天仍显示 1/1/1900，而对照表写 L16 已清空（未再截图）。这是修复前遗留的测试行数据，写入代码已修；清理测试数据时一并处理。
- 对照表 D2 行把 dailyJob 的时间写成「2026-12-01 23:42Z（中国 12/1 07:42）」，应为 11/30 23:42Z。
- 条块文字比条块长时，边框线穿过文字、个别「William」被条块边缘截断，对照表第 3 节 #3 已记录为接受。
- 12/7 Perry 加班那天不在 4 周截图窗口内，靠图例和 8 周图的橙色列体现。
