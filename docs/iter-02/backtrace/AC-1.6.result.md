| Then 子句 | 代码证据 | 判定 | 说明 |
|---|---|---|---|
| 提交被拒，返回业务错误码 DAILY_LIMIT_EXCEEDED 与提示「今日报修已达上限（每天最多 3 张）」 | src/use-cases/submit-repair-order.ts:33 | 覆盖 | L32 判上限命中后 L33 返回该 code 与 DAILY_LIMIT_MESSAGE（daily-limit.ts:1-2 为 3 张与原文） |
| 库里工单无新增 | src/use-cases/submit-repair-order.ts:33 | 覆盖 | L33 直接 return，早于 L36 repo.save，不写库 |
| 学生 A 当日计数仍为 3 | src/use-cases/submit-repair-order.ts:33 | 覆盖 | L33 早退无写入，L24-31 按人按日查询仍为 3 |
结论：一致
