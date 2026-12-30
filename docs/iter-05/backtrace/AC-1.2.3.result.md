| Then 子句 | 代码证据 | 判定 | 说明 |
|---|---|---|---|
| 抢单被拒，返回业务错误码 ORDER_ALREADY_TAKEN 与提示「工单已被抢走」 | src/use-cases/grab-repair-order.ts:41 | 覆盖 | L40 要求 status=pending（grab-policy.ts:11），不满足→L41 返回 ORDER_ALREADY_TAKEN |
| 库中工单 B 的 status 仍为 assigned、assigneeId 仍为 W1，数据不变 | src/use-cases/grab-repair-order.ts:41 | 覆盖 | L41 早退，未执行 L43-49 的 UPDATE，数据不变 |
结论：一致
