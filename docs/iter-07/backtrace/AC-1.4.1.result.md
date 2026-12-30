| Then 子句 | 代码证据 | 判定 | 说明 |
|---|---|---|---|
| T0 与 47h59m 时列表中 D 的 overdue 均为 false | src/domain/timeout-policy.ts:6 | 覆盖 | L6 时差 >= TIMEOUT_MS（48h，L1-2）判超时；47h59m 不足 48h 为 false |
| 48h00m 时 D 的 overdue 为 true（显示「已超时」），且 D 的 status 仍为 pending、assigneeId 仍为 null | src/domain/timeout-policy.ts:6 | 覆盖 | L5 pending 通过，L6 48h 达阈值 true；list L16 仅计算 overdue 不写库 |
| 查询后库中该行 status 仍为 pending、assigneeId 仍为 null（超时只是查询时计算，不写库） | src/use-cases/list-repair-orders.ts:16 | 覆盖 | L12-16 仅 find 并 map 计算 overdue，无 update/save |
结论：一致
