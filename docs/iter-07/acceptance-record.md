# 验收记录 · 第 7 轮

> 放 `docs/iter-07/acceptance-record.md`，**每轮一份**。这是**作品质量 20% 的评分唯一依据**——没写进这张表的，按"未做"计入分母。
> 谁填：本组按验收标准署名的负责人；验收员（另一组）判通过后签字。
> **AC 与测试的对应关系已在闸门 A1 写好，这里不重复**，只记"这条判了什么、证据在哪、谁负责"。

---

## 第 7 轮（2026-12-28）

| 验收标准 | 判定条件（抄闸门 A1 一句话） | 负责人 | 证据（测试文件 / 命令输出 / 提交） | 判定 | 验收员 |
|---|---|---|---|---|---|
| AC-1.4.1 | T0 与 47h59m 时列表中 D 的 overdue 均为 false；48h00m 时 D 的 overdue 为 true（显示「已超时」），且 D 的 status 仍为 pending、assigneeId 仍为 null；查询后库中该行 status 仍为 pending、assigneeId 仍为 null（超时只是查询时计算，不写库） | 陈旭 | `tests/repair-order-timeout.test.ts:20`；`docs/iter-07/evidence.md`（红 14:31 / 绿 14:33 / 变异 14:33） | □通过 □未通过 | |
| AC-1.4.2 | 抢单后 D 的 status 为 assigned、assigneeId 为 W1、overdue 为 false；处理中后 status 为 processing、assigneeId 为 W1、overdue 为 false；完成后 status 为 completed、assigneeId 为 W1、overdue 为 false；submitterId 仍为 A、submitTime 仍为 T0 | 王冰杰 | `tests/repair-order-timeout.test.ts:47`；`docs/iter-07/evidence.md`（红 14:31 / 绿 14:33 / 变异 14:33） | □通过 □未通过 | |
| AC-1.4.3 | A 的列表中 E1 / E2 / E3 的 overdue 均为 false，status 分别为 assigned / processing / completed，assigneeId 均为 W1；B 的列表中 D 的 overdue 为 true（对照：同为 72 小时前的待受理单显示已超时） | 陈旭 | `tests/repair-order-timeout.test.ts:78`；`docs/iter-07/evidence.md`（红 14:31 / 绿 14:33 / 变异 14:33） | □通过 □未通过 | |
| AC-1.4.4 | 撤销、抢单与 W1 的两次更新均成功；W2 的越权被拒（返回业务错误码 NOT_ASSIGNEE 与提示「只能更新自己接的工单」）；A 的报修列表只剩 O1：status 为 completed、assigneeId 为 W1、submitTime 仍为 T0、overdue 为 false；被撤销的 O2 不在列表中 | 王冰杰 | `tests/repair-order-timeout.test.ts:109`；`docs/iter-07/evidence.md`（红 14:31 / 绿 14:33 / 变异 14:33） | □通过 □未通过 | |

> 判定只填 **通过 / 未通过**，不写"基本通过""差不多"。未通过的要写原因到下一行。

---

## 未通过 / 阻断项

| 验收标准 | 为什么未通过 | 属阻断吗 | 处置（修 / 记入 retro 下轮候选） |
|---|---|---|---|
| | | □是 □否 | |

> **只修"验收员判不通过且属阻断"的项**；其余记入 `retro.md` 的"下轮候选"，不在这轮硬改。

---

## 本轮覆盖自检

- [x] 闸门 A 区每条 AC 都出现在本表（一条不漏）
- [x] 每条的证据指向真实文件 / 命令输出，不是"口头说通过"
- [x] `node tools/ac-coverage.mjs --iter 7` 全绿（W2 提示 6 个 unit 文件没有 `@ac`、W3 提示前几轮旧 unit 文件 `cancel-policy.test.ts`、`daily-limit.test.ts`、`data-source.test.ts`、`grab-policy.test.ts`、`update-policy.test.ts`，均非阻断，已在 evidence.md 末尾说明）
- [x] 负责人列两人都有（不集中在同一人）

---

## 教师怎么用

- **只看这张表 + 闸门 A 区**：AC 对不上测试、记录写通过但找不到测试文件 → 前置单会标红，答辩现场必问。
- **未做的计入分母**：空着不填的 AC 不算"跳过"，算"未做"。
- 判定为"通过"但证据栏空 → 按未通过处理。
