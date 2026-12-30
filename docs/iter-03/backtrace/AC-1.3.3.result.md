| Then 子句 | 代码证据 | 判定 | 说明 |
|---|---|---|---|
| 撤销被拒，返回业务错误码 CANCEL_NOT_ALLOWED 与提示「只能撤销自己待受理的工单」 | src/use-cases/cancel-repair-order.ts:30 | 覆盖 | cancel-policy.ts:11 status 非 pending 返回 false，L29-30 拒绝并返回 CANCEL_NOT_ALLOWED |
| 工单 E 未被删除且 status 仍为 assigned，学生 A 的报修列表仍显示 E | src/use-cases/cancel-repair-order.ts:30 | 覆盖 | L30 早于 L32 删除，且无改状态写入，E 原样保留 |
结论：一致
