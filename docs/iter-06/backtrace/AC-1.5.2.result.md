| Then 子句 | 代码证据 | 判定 | 说明 |
|---|---|---|---|
| 更新成功 | src/use-cases/update-repair-order-status.ts:52 | 覆盖 | L41 本人校验、L44 processing→completed 允许（update-policy.ts:3），L51 更新、L52 ok:true |
| 库中工单 E 的 status 变为 completed（已完成）、assigneeId 仍为 W1 | src/use-cases/update-repair-order-status.ts:51 | 覆盖 | L51 repo.update 仅写 status=nextStatus；assigneeId 未动 |
| submitterId 仍为 A，building / room / description / submitTime 不变 | src/use-cases/update-repair-order-status.ts:51 | 覆盖 | L51 仅更新 status，其余字段无写入 |
结论：一致
