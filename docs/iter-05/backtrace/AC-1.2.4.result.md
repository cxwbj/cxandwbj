| Then 子句 | 代码证据 | 判定 | 说明 |
|---|---|---|---|
| 两次抢单均被拒，返回业务错误码 ORDER_ALREADY_TAKEN 与提示「工单已被抢走」 | src/use-cases/grab-repair-order.ts:41 | 覆盖 | L40 仅 pending 可抢（grab-policy.ts:11）；processing/completed 均→L41 拒绝 |
| 库中工单 P 仍为 status="processing"、assigneeId="W1"，工单 Q 仍为 status="completed"、assigneeId="W1"，数据不变 | src/use-cases/grab-repair-order.ts:41 | 覆盖 | L41 早退，UPDATE（L43-49）未执行，两单数据不变 |
结论：一致
