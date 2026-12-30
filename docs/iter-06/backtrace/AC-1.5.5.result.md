| Then 子句 | 代码证据 | 判定 | 说明 |
|---|---|---|---|
| 更新被拒，返回业务错误码 ORDER_NOT_FOUND 与提示「工单不存在」 | src/use-cases/update-repair-order-status.ts:39 | 覆盖 | L37 按 id 查找得 null，L38 !existing→L39 返回 ORDER_NOT_FOUND 与提示 |
| 库中工单总数仍为 1、按 id 99999 查不到记录、工单 E 仍为 status="pending" 且 assigneeId 为 null，数据不变 | src/use-cases/update-repair-order-status.ts:39 | 覆盖 | L39 早退，无写操作，库内数据不变 |
结论：一致
