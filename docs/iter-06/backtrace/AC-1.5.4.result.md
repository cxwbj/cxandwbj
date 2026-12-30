| Then 子句 | 代码证据 | 判定 | 说明 |
|---|---|---|---|
| 三次更新均被拒，返回业务错误码 INVALID_STATUS_TRANSITION 与提示「当前状态不允许该操作」 | src/use-cases/update-repair-order-status.ts:45 | 覆盖 | L44 仅允许 assigned→processing、processing→completed，其余→L45-49 拒 |
| 库中 E1 仍为 status="assigned"、E2 仍为 status="processing"、E3 仍为 status="completed"，assigneeId 都仍为 W1，数据不变 | src/use-cases/update-repair-order-status.ts:45 | 覆盖 | L45-49 早退，未执行 L51 repo.update，三单不变 |
结论：一致
