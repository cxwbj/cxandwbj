| Then 子句 | 代码证据 | 判定 | 说明 |
|---|---|---|---|
| 10 个结果中恰好 1 个成功，其余 9 个被拒（返回业务错误码 ORDER_ALREADY_TAKEN 与提示「工单已被抢走」） | src/use-cases/grab-repair-order.ts:50 | 覆盖 | L43-49 带 status=pending 条件的原子 UPDATE，仅一个 affected=1；其余走 L53 ORDER_ALREADY_TAKEN |
| 库中工单 B 的 status 为 assigned，assigneeId 恰等于那 1 个成功维修工的 workerId | src/use-cases/grab-repair-order.ts:46 | 覆盖 | L46 同一 UPDATE 写入 status=assigned 与 assigneeId=workerId，胜者唯一 |
| submitterId / building / room / description / submitTime 不变 | src/use-cases/grab-repair-order.ts:46 | 覆盖 | L46 仅 set status 与 assigneeId，其他字段不动 |
结论：一致
