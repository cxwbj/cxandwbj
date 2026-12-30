| Then 子句 | 代码证据 | 判定 | 说明 |
|---|---|---|---|
| 两次更新均被拒，返回业务错误码 NOT_ASSIGNEE 与提示「只能更新自己接的工单」 | src/use-cases/update-repair-order-status.ts:42 | 覆盖 | L41 isAssignee 比对 assigneeId===workerId，W2 不过→L42 返回 NOT_ASSIGNEE |
| 库中工单 E 仍为 status="assigned"、assigneeId="W1"，工单 F 仍为 status="processing"、assigneeId="W1"，数据不变 | src/use-cases/update-repair-order-status.ts:42 | 覆盖 | L42 早退，未执行 L51 更新，E/F 不变 |
结论：一致
