# retro.md · 第 5 轮复盘

## 第 5 轮（2026-12-28）

- **卡在哪 / 怎么解**：并发抢单的互斥怎么落库——在单连接 better-sqlite3 上「先查再写」会让 `Promise.all` 的 10 个调用都过预检、10 个人全抢到，AC-1.2 写死了「10 人同时抢，恰好 1 人成功、9 人被拒」。解法：在「抢单」用例里先 `canGrabOrder` 预检，再用事务内条件更新 `UPDATE repair_orders SET status='assigned', assigneeId=:workerId WHERE id=:orderId AND status='pending'` 落库，只有 `result.affected === 1` 才算抢到，落败者一律返回错误码 `ORDER_ALREADY_TAKEN` 与提示「工单已被抢走」；按 `AC-1.2.k` 把一条 PRD 并发场景续编成 4 段（正常 / 并发边界 / 后到者 / 抢非待受理），B 区逐条核对后签字。（证据：`docs/iter-05/gate.md` A0 续编说明与 A1、`docs/iter-05/evidence.md` 变异 1~4 段）
- **代价**：`assigneeId` 只加了一个可空列，不建维修工表；撤销仍是「先查后删」，与抢单同时到达时可能删掉刚被绑定的单（PRD §6 未列该竞争，本轮 A2 明确不扩）；抢单入口只收 `workerId` 无角色字段，学生越权调用不会被拦；工单 id 不存在 / 脏数据没有专门 AC（id 不存在按 `ORDER_NOT_FOUND` 兜底）；AC-1.2.4 的 processing / completed 两行仍由测试经实体仓储预置，没有「更新状态」入口产出。不这么砍，半天 5 的并发互斥判据会被角色/状态机扩容挤掉。
- **下轮候选**：维修工更新工单状态（AC-1.5，半天 6）：用抢单真实产出的 `assigned` 单（替代手工预置），做「只能更新自己接的工单」的归属校验——非本人接的单被拒、状态不变；同时把状态流转 `assigned → processing → completed` 补成真实入口。
