| Then 子句 | 代码证据 | 判定 | 说明 |
|---|---|---|---|
| A 的列表中 E1 / E2 / E3 的 overdue 均为 false，status 分别为 assigned / processing / completed，assigneeId 均为 W1 | src/domain/timeout-policy.ts:5 | 覆盖 | L5 仅 pending 可能超时，其余状态直接 false；状态由 grab L46/update L51 写入 |
| B 的列表中 D 的 overdue 为 true（对照：同为 72 小时前的待受理单显示已超时） | src/domain/timeout-policy.ts:6 | 覆盖 | L5 pending 通过，L6 72h >= 48h（L1）返回 true；list L16 计算 overdue |
结论：一致
