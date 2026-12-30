| Then 子句 | 代码证据 | 判定 | 说明 |
|---|---|---|---|
| 撤销被拒，返回业务错误码 CANCEL_NOT_ALLOWED 与提示「只能撤销自己待受理的工单」 | src/use-cases/cancel-repair-order.ts:30 | 覆盖 | L29 非本人时 canCancelOrder 返回 false（cancel-policy.ts:10），L30 返回 CANCEL_NOT_ALLOWED |
| 工单 D 未被删除且 status 仍为 pending，学生 B 的报修列表仍显示 D，学生 A 的列表仍只有 C，数据不变 | src/use-cases/cancel-repair-order.ts:30 | 覆盖 | L30 直接 return，早于 L32 删除；列表按 submitterId 查库，数据不变 |
结论：一致
