| Then 子句 | 代码证据 | 判定 | 说明 |
|---|---|---|---|
| 撤销成功，当日计数回退为 2 | src/use-cases/cancel-repair-order.ts:32 | 覆盖 | L32 删除待受理单、L33 ok:true；今日计数按查库行数自然回退为 2 |
| 提交 G 成功、G 以 status="pending" 入库、当日计数回到 3 | src/use-cases/submit-repair-order.ts:39 | 覆盖 | L32 计数 2 未达上限 3；L36-39 入库 status:'pending'，L43 返回 ok:true |
| 随后再提交第 4 张被拒，返回业务错误码 DAILY_LIMIT_EXCEEDED 与提示「今日报修已达上限（每天最多 3 张）」，库无新增 | src/use-cases/submit-repair-order.ts:33 | 覆盖 | L32 计数 3 命中上限，L33 返回 DAILY_LIMIT_EXCEEDED 且早于 L36 save 不写库 |
结论：一致
