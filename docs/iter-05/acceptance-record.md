# 验收记录 · 第 5 轮

> 放 `docs/iter-05/acceptance-record.md`，**每轮一份**。这是**作品质量 20% 的评分唯一依据**——没写进这张表的，按"未做"计入分母。
> 谁填：本组按验收标准署名的负责人；验收员（另一组）判通过后签字。
> **AC 与测试的对应关系已在闸门 A1 写好，这里不重复**，只记"这条判了什么、证据在哪、谁负责"。

---

## 第 5 轮（2026-12-28）

| 验收标准 | 判定条件（抄闸门 A1 一句话） | 负责人 | 证据（测试文件 / 命令输出 / 提交） | 判定 | 验收员 |
|---|---|---|---|---|---|
| AC-1.2.1 | 抢单成功；库中工单 B 的 status 变为 assigned（已接单）、assigneeId 变为 W1（绑定该维修工）；submitterId 仍为 A，building / room / description / submitTime 不变 | 陈旭 | `tests/repair-order-grab.test.ts:16`；`docs/iter-05/evidence.md`（红 13:49 / 绿 13:55 / 变异 13:55） | □通过 □未通过 | |
| AC-1.2.2 | 10 个结果中恰好 1 个成功，其余 9 个被拒（返回业务错误码 ORDER_ALREADY_TAKEN 与提示「工单已被抢走」）；库中工单 B 的 status 为 assigned，assigneeId 恰等于那 1 个成功维修工的 workerId；submitterId / building / room / description / submitTime 不变 | 王冰杰 | `tests/repair-order-grab.test.ts:32`；`docs/iter-05/evidence.md`（红 13:49 / 绿 13:55 / 变异 13:55–13:56） | □通过 □未通过 | |
| AC-1.2.3 | 抢单被拒，返回业务错误码 ORDER_ALREADY_TAKEN 与提示「工单已被抢走」；库中工单 B 的 status 仍为 assigned、assigneeId 仍为 W1，数据不变 | 陈旭 | `tests/repair-order-grab.test.ts:60`；`docs/iter-05/evidence.md`（红 13:49 / 绿 13:55 / 变异 13:55–13:56） | □通过 □未通过 | |
| AC-1.2.4 | 两次抢单均被拒，返回业务错误码 ORDER_ALREADY_TAKEN 与提示「工单已被抢走」；库中工单 P 仍为 status="processing"、assigneeId="W1"，工单 Q 仍为 status="completed"、assigneeId="W1"，数据不变 | 王冰杰 | `tests/repair-order-grab.test.ts:81`；`docs/iter-05/evidence.md`（红 13:49 / 绿 13:55 / 变异 13:56） | □通过 □未通过 | |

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
- [x] `node tools/ac-coverage.mjs --iter 5` 全绿（W2/W3 提示的是前几轮旧 unit 文件 `cancel-policy.test.ts`、`daily-limit.test.ts`、`data-source.test.ts`，非阻断，已在 evidence.md 末尾说明）
- [x] 负责人列两人都有（不集中在同一人）

---

## 教师怎么用

- **只看这张表 + 闸门 A 区**：AC 对不上测试、记录写通过但找不到测试文件 → 前置单会标红，答辩现场必问。
- **未做的计入分母**：空着不填的 AC 不算"跳过"，算"未做"。
- 判定为"通过"但证据栏空 → 按未通过处理。
