| Then 子句 | 代码证据 | 判定 | 说明 |
|---|---|---|---|
| 抢单成功 | src/use-cases/grab-repair-order.ts:51 | 覆盖 | L40 校验 pending 通过；L43-49 条件更新；L50-51 affected=1 返回 ok:true |
| 库中工单 B 的 status 变为 assigned（已接单）、assigneeId 变为 W1（绑定该维修工） | src/use-cases/grab-repair-order.ts:46 | 覆盖 | L46 set status=GRAB_TO_STATUS（'assigned'）、assigneeId=workerId |
| submitterId 仍为 A，building / room / description / submitTime 不变 | src/use-cases/grab-repair-order.ts:46 | 覆盖 | L46 仅改 status 与 assigneeId，其他字段无写入 |
结论：一致
