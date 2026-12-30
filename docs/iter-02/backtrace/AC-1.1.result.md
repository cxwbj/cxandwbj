| Then 子句 | 代码证据 | 判定 | 说明 |
|---|---|---|---|
| 提交成功，返回新工单 id | src/use-cases/submit-repair-order.ts:43 | 覆盖 | 成功返回 ok:true 与 saved.id；L16/L32 仅非法输入与超限才拒绝 |
| 库里新增一条工单记录：status="pending"（待受理）、submitterId="A"、submitTime=当前时间 | src/use-cases/submit-repair-order.ts:36 | 覆盖 | L36-40 repo.save(repo.create({...data,status:'pending',submitTime:now})) |
| 学生 A 当日计数=3 | src/use-cases/submit-repair-order.ts:32 | 覆盖 | L24-31 按人按日计数 todayCount，2+1=3 未达上限（daily-limit.ts:5 达 3 才拒） |
结论：一致
