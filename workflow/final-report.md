# Ops × Tech 项目看板：最终报告

日期：2026-12-01。给主人本人，部署链接不要转给其他人。

## 1. 结论

D1–D23 在测试副本上都有验证记录。第二轮独立审查 verdict 为 **APPROVED**，`review.json` 的 findings 为空。看板只在测试副本上验证过，没有接入正式表。

## 2. 部署链接（只给主人）

「Ops Board 测试」部署，最新版本 14：

https://script.google.com/a/macros/yamibuy.com/s/AKfycbxedk4Dl0KtwjfggtngjBr1E7lhkPPLC6-cpOYitJoMGZID91yxJtu8vuk_olkuAiKV-A/exec

- 链接取自源码 `src/ConstantsP4.js` 第 216 行，与对照表里的部署 ID（`AKfycbxedk4…kuAiKV-A`）一致。本步骤没有重新调用 Apps Script 的部署列表。
- 如需核对，可在项目 `1T__5Fh_EXh6qlZsos_48W78pkuaIPQAiaY4_k5I_S8w6O_At8IWFd_SC` 的「部署」里查看。
- 原部署「PD 看板 应用」没有改动。

## 3. 源码与文档位置

- 源码：`d:/code/kiroWP/docs/active/ops-op-board/src/`，对应 Apps Script 项目 `1T__5Fh_…8IWFd_SC`。对照表记录 src/ 与线上一致。
- `docs/active/ops-op-board` 不是 git 仓库，所有改动都没有提交。
- 设计文档：`docs/active/ops-op-board/2026-11-30-ops-op-board-design.md`
- 对照表（D1–D23）：`docs/active/ops-op-board/verification/decision-traceability.md`。旧版细节在 `d1-d23-verification.md`。
- 验收记录：`verification/FEAT-003-findings.md`、`FEAT-004-findings.md`、`FEAT-005-findings.md`
- 截图：`verification/` 下各 FEAT 目录和 `round1/`、`round2/`
- 审查：`workflow/review.json`、`workflow/review.md`

## 4. 审查结论

- verdict：**APPROVED**，findings 为空。
- 上一轮三项阻塞已关闭：
  - R1：时间轴文字叠压和标签被裁。
  - R2：每小时 `digestTick` 自动运行的证据。
  - R3：两处截图描述与截图不符。
- 审查人没有重跑验证。R2 采信的是对照表里的执行记录，审查人无法重查 Apps Script 执行记录。
- 审查中的工作区检查：文件都小于 800 行，src/ 里没有密钥，没有读写正式表。

## 5. 已知问题

审查列出的非阻塞项：

1. `F5-settings-01.png` 拍摄时设置还是「每天 14 点」，不是最终设置「每周二 9 点」。最终设置以 `apiSaveSettings` 的返回值为证据。
2. `R3-conflict.png` 里 861 的人天仍显示 1/1/1900。表格 `OP List!L16` 已清空，之后没有再截图确认。写入代码已修，清理测试数据时一并处理。
3. 对照表 D2 行把 `dailyJob` 的时间写成 12/1 23:42Z，应为 11/30 23:42Z。
4. 条块文字比条块长时，边框线会穿过文字。这是接受的现状。
5. 12/7 Perry 加班那天不在 4 周截图窗口内，靠图例和 8 周图的橙色列体现。
6. 其他：
   - 状态看板的第 10 列「未填状态」需要横向滚动查看。
   - 「Closed OP 里脚本归档的已完成项按 Q4 计入负载」在当前数据里没有对应行，没有验证过。
   - 变更日志「编辑」类行在 A 列编号补上前写入，编号列为空，这是 FEAT-002 已知的顺序问题。
   - 业务角色测试后 `配置!D2` 已改回「管理员」，改回后没有再刷新页面确认。
7. 测试副本里留有测试数据：861、873（空行）、853、857、858、860、862、864、865–875 等。

## 6. 需要主人做的事

1. **P5 接入正式表**：不在本期范围，需主人另行批准后再做。批准前不要读写正式表 `1HrfnB-x6LtCPKlCRDkbl4qqhiawRpHg74E4e80r6SDo`。
2. **清理多建的空项目**「Ops Board（测试）」`1OEclF-YnSa8Q37UKUolxXDymd2-MTwdI0WmyrlgK5YUxxdfNudC6xkrJ`：未使用，也没有被删除。
3. 决定测试副本里的测试数据是否清理（见第 5 节第 7 点）。
4. 汇总邮件的发信授权只能主人本人完成。换账号或改 scope 时需要重新授权。
