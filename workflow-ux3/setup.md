# ux3 准备记录（workflow wf_0bf4f656b8e9d755）

记录时间：2026-12-08 17:41（本机时间，shell 获取）。本步骤只读，没有改代码和表格内容。

## 1. 备份

| 对象 | 备份 |
|---|---|
| 本地 src | `d:\code\kiroWP\docs\active\ops-op-board\src-v18-backup\`（Copy-Item -Recurse，62 个文件；原先不存在同名目录） |
| 测试副本 1Twq8bEj46pY0LqWy3HmPQ868D1vgE9GoLUFlN8TUlM4 | `1wFqPyIlJ4Ta2px7pAKJP5ZTb2p2tOxH3sKuH9f2Ococ`「[BACKUP before ux3 2026-12-08] 测试副本」 |
| 辅助表格 1j2wSJ-TrIAzYgP4TG2TPue6zvESc2e0wpDuf1yOIPaU | `1yEleMRgCcy5a22R4GkHQIIA_qSS5qiWiZa_qe-aG8xw`「[BACKUP before ux3 2026-12-08] 辅助表格」 |

正式表 1HrfnB-x6LtCPKlCRDkbl4qqhiawRpHg74E4e80r6SDo 没有读写。

## 2. 线上代码与部署

- 部署：「Ops Board 测试」(AKfycbxedk4D…AiKV-A) = **版本 18**（更新于 2026-12-03T00:10Z）；「PD 看板 应用」= 版本 1；另有 HEAD 测试部署。
- 最新版本是 18（v18 说明：CLOSED_RECENT_PAST_WEEKS=2）。
- 线上 HEAD 共 62 个文件，文件名与本地 `src\` 62 个一一对应；每个文件的开头注释预览与本地一致。
- 逐字比对了 appsscript.json、MailAuthTest、FieldOptions、js_add_form，完全一致；本地 Constants.js 第 445 行 `CLOSED_RECENT_PAST_WEEKS = 2`，与 v18 一致。
- 未发现差异。注意：项目元数据「Modified」是 2026-12-08T06:18Z，晚于 v18 建版本时间；本地 src 最后修改是 12-03。其余 58 个文件没有逐字比对（MCP 一次只能取一个文件、内容量大），后续推送前如需完全保险，可再按文件比对改动涉及的文件。

## 3. 数据基线（测试后清理按此核对）

### 测试副本
- 页签：OP List（gid 434440337，329×29）、Closed OP（gid 523340138，738×51）。
- **OP List 需求行：92**（Developing 56：第 5–60 行；Waiting Pool 28：第 62–89 行；新增/未排优先级 8：第 92–99 行；Adhoc 0）。分区标题行 2、4、61、90，第 91 行是新增区表头。最后一行第 99 行「855 P65 规范项目支持」。比导入报告（91）多 855 一条，是主人导入后加的。
- **Closed OP 数据行：483**（第 2–484 行，最后一行 484「843 3PL GSS 客户 001 仓开放 Amazon Shipping 物流」）。比导入报告（482）多 1 行。
- 透视表（数据范围 API 读不到，按导入报告位于 T2、W2，来源 Closed OP）：
  - T2「Product Manager / COUNTUNIQUE of OP No.」：Chirs 2、Claire 13、David 8、Dean 1、Divid 2、Eaven 61、Free 1、Hank 2、Ivy 1、Ivy Wang 2、Jeff 45、Jenny 15、Jessie 2、Kyle 4、Leah 1、Lisa 1、Logan 1、Luke 2、Magi 34、Roy 1、Sally 41、Serena 2、Simon 2、Sophie 42、Tina 2、Waylon 15、Wheat 1、William 125、Xiaolu 5、Ziyi 8；**Grand Total 441**（第 33 行）。
  - W2「Function / COUNTUNIQUE of OP No.」：3PL 52、BPM 46、Capacity 4、Dashboard 10、ICQA 33、Multi/Other 9、Packing 33、Picking 28、Pre-Receive 10、Put Away 9、PW Sorting 3、Receive 28、Replenish 1、Restock 16、RMA/VR 3、Setting 5、Tech 75、Trans 79；**Grand Total 441**（第 21 行）。

### 辅助表格（7 页）
- **配置**：人员表 25 人（第 2–26 行，表头 姓名/全名/邮箱/角色/计入产能/默认每周天数/备注）：

| 行 | 姓名 | 全名 | 邮箱 | 角色 | 计入产能 | 每周天数 | 备注 |
|---|---|---|---|---|---|---|---|
| 2 | William | William He | william.he@yamibuy.com | 管理员 | N | 5 | PM，可以在看板上添加自己的工作（D14） |
| 3 | Chris Li | Chris Li | chris.li@yamibuy.com | 技术 | Y | 5 | 只写「Chris」时默认是他 |
| 4 | Jun | Jun Qu | jun.qu@yamibuy.com | 技术 | Y | 5 | |
| 5 | Luke | Luke Yang | luke.yang@yamibuy.com | 技术 | Y | 5 | |
| 6 | Nikki | Nikki Ma | nikki.ma@yamibuy.com | 技术 | Y | 5 | |
| 7 | Perry | Perry Wang | perry.wang@yami.com | 技术 | Y | 5 | 域名 @yami.com，不是笔误 |
| 8 | Aiden | Aiden Duan | aiden.duan@yamibuy.com | 技术 | N | 5 | 休假中，主人可以随时改回 Y |
| 9 | James | James Wu | james.wu@yamibuy.com | 技术 | N | 5 | 组外支持 |
| 10 | Chris Peng | Chris Peng | chris.peng@yamibuy.com | 业务 | N | 5 | 库管；他的需求 Project Owner 写 chris.peng |
| 11 | Claire | Claire Zhao | claire.zhao@yamibuy.com | 业务 | N | 5 | |
| 12 | Eaven | Eaven Wang | eaven.wang@yamibuy.com | 业务 | N | 5 | |
| 13 | Han | Han Liu | han.liu@yamibuy.com | 业务 | N | 5 | |
| 14 | Jason | Jason Huo | jason.huo@yamibuy.com | 业务 | N | 5 | |
| 15 | Jeff | Jeff Gu | jeff.gu@yamibuy.com | 业务 | N | 5 | |
| 16 | Jerry | Jerry Yeh | jerry.yeh@yamibuy.com | 业务 | N | 5 | |
| 17 | Kyle | Kyle Yao | kyle.yao@yamibuy.com | 业务 | N | 5 | |
| 18 | Little | Little Lyu | little.lyu@yamibuy.com | 业务 | N | 5 | |
| 19 | Xiaolu | Xiaolu Li | xiaolu.li@yamibuy.com | 业务 | N | 5 | |
| 20 | Magi | Magi Ma | magi.ma@yamibuy.com | 业务 | N | 5 | |
| 21 | Sally | Sally Jia | sally.jia@yamibuy.com | 业务 | N | 5 | |
| 22 | Sophie | Sophie Xu | sophie.xu@yamibuy.com | 业务 | N | 5 | |
| 23 | Spark | Spark Lin | spark.lin@yamibuy.com | 业务 | N | 5 | |
| 24 | Kunxin | Kunxin Chen | kunxin.chen@yamibuy.com | 业务 | N | 5 | |
| 25 | Ziyi | Ziyi Fang | ziyi.fang@yamibuy.com | 业务 | N | 5 | |
| 26 | Wheat | Wheat Zhang | wheat.zhang@yamibuy.com | 业务 | N | 5 | |

- 配置参数块（J:K）：插单预留比例 0.2、时区 Asia/Shanghai、周期周数 4、邮件频率 每周、发送星期 周二、发送时间 9、**编号计数器 856**。
- **排期明细**：2 行数据（801 Jun 2026-11-26～12-09 10 天；843 Luke 2026-11-25～12-01 5 天）。
- **工作日历**：1 行数据（2027-01-01 待定，备注「等 HR 通知」）。
- **变更日志**：137 行数据（第 2–138 行，最后一行时间 2026-12-08 09:51:01）。只追加，测试会新增行，清理时删掉第 138 行之后的测试行。
- **延期标注**：0 行数据（只有表头）。
- **例会基线**：0 行数据（只有表头）。
- **提醒**：0 行数据（只有表头）。
