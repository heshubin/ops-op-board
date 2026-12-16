# Round 5 实现记录（只读回归，无代码改动）

- 日期：2026-12-16
- 本轮为发版前全量回归，**未修改任何源码、未写入业务数据、未触发邮件、未访问正式表**。
- 实际改动只有 `rounds/round-5/` 下的记录文档和交接/追踪文档。

## 执行记录

1. **A 组 发布物**
   - `git status -sb`：`main...origin/main` 干净（开工时仅 `rounds/round-5/` 未跟踪）。
   - `clasp deployments`：测试部署 `AKfycbx...` @39；「PD 看板 应用」 `AKfycbw...` @1；另有 @HEAD。
   - `clasp clone` 到系统临时目录逐文件 Hash 比对：本地 `src/` 77 个文件、线上 77 个文件，全部一一对应、内容一致（0 差异）。
   - 数据源常量：`Constants.js` 的 `SOURCE_SPREADSHEET_ID` = `1Twq8bEj...`（测试副本）、`AUX_SPREADSHEET_ID` = `1j2wSJ-...`（测试辅助表）；正式表 ID 只用于 `assertNotProduction_` 拦截。
   - 密钥扫描：未发现 `client_secret`、`refresh_token`、`private_key`、OAuth token 等敏感内容。
   - 触发器：Execution API 调用只读 `listTriggers` 返回 403（当前授权无法通过 API 执行），现场列举未执行；按交接记录为 5 个触发器且都指向测试副本，代码里建触发器前有 `assertNotProduction_(SOURCE_SPREADSHEET_ID)` 保护。

2. **B 组 1440 宽页面走查（Playwright 连主人 Chrome，打开测试部署）**
   - 打开页面时发现浏览器 `localStorage` 里仍保留前一轮的筛选 `Project Owner=Claire`（属于视图状态本地缓存，不是表格数据）；点「清除筛选」恢复到 11 条。之后各项走查面为：时间轴 11、状态看板 11、风险清单 15、例会。
   - 依次检查：页头、时间轴工具栏（按人/按需求、2/4/8 周/季度、上一周/今天/下一周、图例开合、周卡片折叠/展开、最大化/退出）、时间轴条块与小卡、筛选与空状态、日期表头菜单（Esc/关闭按钮/点外）、状态看板与抽屉、风险清单、例会、设置弹窗 4 个页签、新增需求弹窗（仅打开后取消）、铃铛面板。
   - 所有截图存 `rounds/round-5/screens/`（gitignore），逐张打开查看。

3. **C 组 1024×768 响应式**
   - `setViewportSize(1024, 768)` 后检查：页头折两行高度 116px，所有页头按钮同一行（y=49），filterbar 39px，`scrollWidth == clientWidth`（无横向溢出）；设置弹窗可用；状态看板列横向滚动正常；控制台 0 error（1 条宿主 sandbox warning）。

4. **D 组 数据不变量**
   - 回归前后用 google-sheets 只读读取并逐值比对，全部 `same=True`：
     - OP List `A1:A400`：rowsLen 99、非空 97、最后一行 855，前后一致。
     - Closed OP `A1:A600`：rowsLen 484（数据 483 行），前后一致。
     - Closed OP 透视表：`T1:Z80` 中 PM 透视 Grand Total = 441，Function 透视 Grand Total = 441。
     - 配置 `A1:C40`：26 行（表头 + 25 人），前后一致。
     - 排期明细 `A1:F30`：4 行（表头 + 843/801/687），前后一致。
   - 变更日志 `A240:G700` 最后一条仍是 `2026-12-15 12:35:35 | 687 | 更新发布时间`，本轮 0 写入。
   - 本轮未触碰例会基线、未扩大发邮动作；期间只出现一条 Round 5 之前的汇总邮件记录（2026-12-15 09:51 定时任务发给 william.he@yamibuy.com）。

## 备忘（未改动）

- 空状态 `.tl-empty` 在 0 条筛选结果时位于 `#timeline` 下方，1440×950 首屏要向下滚约 100px 才看到；本轮未修，记入报告。
- 日期表头菜单打开后，点击图表区域空白不会关闭；点筛选条空白、Esc、「关闭」按钮可关闭。本轮未修，记入报告。
- 回归开工前测试副本的排期明细已是 3 行（比 handover 旧基线多 687 一行，变更日志 2026-12-15 12:35:35 记录），不是本轮产生；需主人确认。
