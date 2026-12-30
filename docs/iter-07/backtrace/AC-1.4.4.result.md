| Then 子句 | 代码证据 | 判定 | 说明 |
|---|---|---|---|
| 撤销、抢单与 W1 的两次更新均成功 | src/use-cases/cancel-repair-order.ts:33 | 覆盖 | cancel L32-33 删且 ok；grab L50-51 ok；update L44→ L51-52 两次合法转换 |
| W2 的越权被拒（返回业务错误码 NOT_ASSIGNEE 与提示「只能更新自己接的工单」） | src/use-cases/update-repair-order-status.ts:42 | 覆盖 | L41 isAssignee 比对 assigneeId===workerId，W2 不过→L42 NOT_ASSIGNEE |
| A 的报修列表只剩 O1：status 为 completed、assigneeId 为 W1、submitTime 仍为 T0、overdue 为 false | src/use-cases/list-repair-orders.ts:16 | 覆盖 | O2 已删（cancel L32）；O1 completed（update L51）、assigneeId W1；timeout L5 false |
| 被撤销的 O2 不在列表中 | src/use-cases/cancel-repair-order.ts:32 | 覆盖 | L32 repo.delete 物理删除，list L12-15 按 submitterId 查库不会返回 |
结论：一致
