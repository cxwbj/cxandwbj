# AC-1.4.1 事实清单（脚本抽取，0 token）



- 测试：tests/repair-order-timeout.test.ts
- 实现：src/app.ts（58 行）、src/entities/RepairOrder.ts（29 行）、src/infra/data-source.ts（13 行）、src/use-cases/submit-repair-order.ts（45 行）、src/use-cases/cancel-repair-order.ts（35 行）、src/use-cases/grab-repair-order.ts（55 行）、src/use-cases/update-repair-order-status.ts（54 行）、src/domain/repair-order.ts（33 行）、src/use-cases/list-repair-orders.ts（18 行）、src/domain/daily-limit.ts（13 行）、src/domain/cancel-policy.ts（14 行）、src/domain/grab-policy.ts（13 行）、src/domain/update-policy.ts（22 行）、src/domain/timeout-policy.ts（8 行）
- Given：注入时钟起点 T0（本地时间 2026-12-28 10:00）；学生 A（submitterId="A"）在 T0 通过「提交报修」用例提交工单 D（status="pending"，assigneeId 为 null）；库中无其他工单
- When：T0 查询 A 的报修列表；把时钟拨到 T0+47 小时 59 分再查询；把时钟拨到 T0+48 小时 0 分再查询
- Then：T0 与 47h59m 时列表中 D 的 overdue 均为 false；48h00m 时 D 的 overdue 为 true（显示「已超时」），且 D 的 status 仍为 pending、assigneeId 仍为 null；查询后库中该行 status 仍为 pending、assigneeId 仍为 null（超时只是查询时计算，不写库）

## 分支

- if (!parsed.success) {（src/use-cases/submit-repair-order.ts:16）
- if (isDailyLimitReached(todayCount)) {（src/use-cases/submit-repair-order.ts:32）
- if (!parsed.success) {（src/use-cases/cancel-repair-order.ts:22）
- if (!order || !canCancelOrder(order, studentId)) {（src/use-cases/cancel-repair-order.ts:29）
- if (!parsed.success) {（src/use-cases/grab-repair-order.ts:30）
- if (!existing) {（src/use-cases/grab-repair-order.ts:37）
- if (!canGrabOrder(existing.status)) {（src/use-cases/grab-repair-order.ts:40）
- if (result.affected === 1) {（src/use-cases/grab-repair-order.ts:50）
- if (!parsed.success) {（src/use-cases/update-repair-order-status.ts:31）
- if (!existing) {（src/use-cases/update-repair-order-status.ts:38）
- if (!isAssignee(existing, workerId)) {（src/use-cases/update-repair-order-status.ts:41）
- if (!canTransitionStatus(existing.status, nextStatus)) {（src/use-cases/update-repair-order-status.ts:44）
- if (order.submitterId !== studentId) return false;（src/domain/cancel-policy.ts:10）
- if (order.status !== 'pending') return false;（src/domain/cancel-policy.ts:11）
- if (order.status !== 'pending') return false;（src/domain/timeout-policy.ts:5）

## 拒绝路径 / 返回

- if (order.submitterId !== studentId) return false;（src/domain/cancel-policy.ts:10）
- if (order.status !== 'pending') return false;（src/domain/cancel-policy.ts:11）
- if (order.status !== 'pending') return false;（src/domain/timeout-policy.ts:5）
- | { ok: false; code: 'INVALID_INPUT' | 'DAILY_LIMIT_EXCEEDED'; message: string };（src/use-cases/submit-repair-order.ts:8）
- return { ok: false, code: 'INVALID_INPUT', message: `输入不合法（${detail}）` };（src/use-cases/submit-repair-order.ts:18）
- | { ok: false; code: 'INVALID_INPUT' | 'CANCEL_NOT_ALLOWED'; message: string };（src/use-cases/cancel-repair-order.ts:15）
- return { ok: false, code: 'INVALID_INPUT', message: `输入不合法（${detail}）` };（src/use-cases/cancel-repair-order.ts:24）
- code: 'INVALID_INPUT' | 'ORDER_NOT_FOUND' | 'ORDER_ALREADY_TAKEN';（src/use-cases/grab-repair-order.ts:21）
- return { ok: false, code: 'INVALID_INPUT', message: `输入不合法（${detail}）` };（src/use-cases/grab-repair-order.ts:32）
- code: 'INVALID_INPUT' | 'ORDER_NOT_FOUND' | 'NOT_ASSIGNEE' | 'INVALID_STATUS_TRANSITION';（src/use-cases/update-repair-order-status.ts:22）
- return { ok: false, code: 'INVALID_INPUT', message: `输入不合法（${detail}）` };（src/use-cases/update-repair-order-status.ts:33）
- code: INVALID_STATUS_TRANSITION_CODE,（src/use-cases/update-repair-order-status.ts:47）
- | { ok: true; id: number }（src/use-cases/submit-repair-order.ts:7）
- | { ok: false; code: 'INVALID_INPUT' | 'DAILY_LIMIT_EXCEEDED'; message: string };（src/use-cases/submit-repair-order.ts:8）
- return { ok: false, code: 'INVALID_INPUT', message: `输入不合法（${detail}）` };（src/use-cases/submit-repair-order.ts:18）
- return { ok: false, code: 'DAILY_LIMIT_EXCEEDED', message: DAILY_LIMIT_MESSAGE };（src/use-cases/submit-repair-order.ts:33）
- status: 'pending',（src/use-cases/submit-repair-order.ts:39）
- return { ok: true, id: saved.id };（src/use-cases/submit-repair-order.ts:43）
- | { ok: true }（src/use-cases/cancel-repair-order.ts:14）
- | { ok: false; code: 'INVALID_INPUT' | 'CANCEL_NOT_ALLOWED'; message: string };（src/use-cases/cancel-repair-order.ts:15）
- return { ok: false, code: 'INVALID_INPUT', message: `输入不合法（${detail}）` };（src/use-cases/cancel-repair-order.ts:24）
- return { ok: false, code: CANCEL_NOT_ALLOWED_CODE, message: CANCEL_NOT_ALLOWED_MESSAGE };（src/use-cases/cancel-repair-order.ts:30）
- return { ok: true };（src/use-cases/cancel-repair-order.ts:33）
- | { ok: true }（src/use-cases/grab-repair-order.ts:18）
- ok: false;（src/use-cases/grab-repair-order.ts:20）
- code: 'INVALID_INPUT' | 'ORDER_NOT_FOUND' | 'ORDER_ALREADY_TAKEN';（src/use-cases/grab-repair-order.ts:21）
- return { ok: false, code: 'INVALID_INPUT', message: `输入不合法（${detail}）` };（src/use-cases/grab-repair-order.ts:32）
- return { ok: false, code: ORDER_NOT_FOUND_CODE, message: ORDER_NOT_FOUND_MESSAGE };（src/use-cases/grab-repair-order.ts:38）
- return { ok: false, code: ORDER_ALREADY_TAKEN_CODE, message: ORDER_ALREADY_TAKEN_MESSAGE };（src/use-cases/grab-repair-order.ts:41）
- .set({ status: GRAB_TO_STATUS, assigneeId: workerId })（src/use-cases/grab-repair-order.ts:46）
- return { ok: true };（src/use-cases/grab-repair-order.ts:51）
- return { ok: false, code: ORDER_ALREADY_TAKEN_CODE, message: ORDER_ALREADY_TAKEN_MESSAGE };（src/use-cases/grab-repair-order.ts:53）
- | { ok: true }（src/use-cases/update-repair-order-status.ts:19）
- ok: false;（src/use-cases/update-repair-order-status.ts:21）
- code: 'INVALID_INPUT' | 'ORDER_NOT_FOUND' | 'NOT_ASSIGNEE' | 'INVALID_STATUS_TRANSITION';（src/use-cases/update-repair-order-status.ts:22）
- return { ok: false, code: 'INVALID_INPUT', message: `输入不合法（${detail}）` };（src/use-cases/update-repair-order-status.ts:33）
- return { ok: false, code: ORDER_NOT_FOUND_CODE, message: ORDER_NOT_FOUND_MESSAGE };（src/use-cases/update-repair-order-status.ts:39）
- return { ok: false, code: NOT_ASSIGNEE_CODE, message: NOT_ASSIGNEE_MESSAGE };（src/use-cases/update-repair-order-status.ts:42）
- ok: false,（src/use-cases/update-repair-order-status.ts:46）
- code: INVALID_STATUS_TRANSITION_CODE,（src/use-cases/update-repair-order-status.ts:47）
- await repo.update(existing.id, { status: nextStatus });（src/use-cases/update-repair-order-status.ts:51）
- return { ok: true };（src/use-cases/update-repair-order-status.ts:52）
- status: string;（src/domain/cancel-policy.ts:6）
- export function canGrabOrder(status: string): boolean {（src/domain/grab-policy.ts:10）
- export function isOverdue(order: { status: string; submitTime: string }, now: Date): boolean {（src/domain/timeout-policy.ts:4）

## 边界

- 未见

## 副作用

- const saved = await repo.save(（src/use-cases/submit-repair-order.ts:36）
- repo.create({（src/use-cases/submit-repair-order.ts:37）
- const order = await repo.findOneBy({ id: orderId });（src/use-cases/cancel-repair-order.ts:28）
- await repo.delete(order.id);（src/use-cases/cancel-repair-order.ts:32）
- const existing = await repo.findOneBy({ id: orderId });（src/use-cases/grab-repair-order.ts:36）
- const existing = await repo.findOneBy({ id: orderId });（src/use-cases/update-repair-order-status.ts:37）
- await repo.update(existing.id, { status: nextStatus });（src/use-cases/update-repair-order-status.ts:51）

## 脚本读不懂的点

- 动态取属性：脚本看不出取的是哪个分支（src/infra/data-source.ts:8）
- 判据里的"已超时"在实现里没出现

> 本清单**没有经过语义理解**：它只说"代码里有哪些形式的判断与返回"，
> 不说"这些判断是否对应判据"。后者交给 `--ask` 或人。
