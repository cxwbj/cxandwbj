# AC-1.5.4 事实清单（脚本抽取，0 token）



- 测试：tests/repair-order-update.test.ts
- 实现：src/app.ts（58 行）、src/entities/RepairOrder.ts（29 行）、src/infra/data-source.ts（13 行）、src/use-cases/submit-repair-order.ts（45 行）、src/use-cases/cancel-repair-order.ts（35 行）、src/use-cases/grab-repair-order.ts（55 行）、src/use-cases/update-repair-order-status.ts（54 行）、src/domain/repair-order.ts（33 行）、src/use-cases/list-repair-orders.ts（18 行）、src/domain/daily-limit.ts（13 行）、src/domain/cancel-policy.ts（14 行）、src/domain/grab-policy.ts（13 行）、src/domain/update-policy.ts（22 行）、src/domain/timeout-policy.ts（8 行）
- Given：库里有学生 A（submitterId="A"）的三张报修单，均绑定维修工 W1（assigneeId="W1"）：工单 E1（status="assigned"）、工单 E2（status="processing"）、工单 E3（status="completed"）
- When：以维修工 W1 身份调用「更新工单状态」用例：E1 → nextStatus="completed"（跳步）、E2 → nextStatus="assigned"（倒退）、E3 → nextStatus="processing"（改已完成的单）
- Then：三次更新均被拒，返回业务错误码 INVALID_STATUS_TRANSITION 与提示「当前状态不允许该操作」；库中 E1 仍为 status="assigned"、E2 仍为 status="processing"、E3 仍为 status="completed"，assigneeId 都仍为 W1，数据不变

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

> 本清单**没有经过语义理解**：它只说"代码里有哪些形式的判断与返回"，
> 不说"这些判断是否对应判据"。后者交给 `--ask` 或人。
