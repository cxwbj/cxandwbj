# GWT 对照 · AC-1.4.2

> 你的输入只有"判据"和"代码事实清单"。**只依据清单判断，不要凭常识补全。**
> 清单里没有证据的，一律写"无法判断"——写"无法判断"是正确回答，不算失败。

## 判据

- **Given**：学生 A（submitterId="A"）在 T0 提交工单 D（status="pending"）；时钟拨到 T0+49 小时（D 已超时，查询 overdue 为 true）
- **When**：维修工 W1 抢单 D 成功 → 查询 A 的报修列表；W1 把 D 更新为处理中（processing）→ 再查询；W1 把 D 更新为已完成（completed）→ 再查询
- **Then**：抢单后 D 的 status 为 assigned、assigneeId 为 W1、overdue 为 false；处理中后 status 为 processing、assigneeId 为 W1、overdue 为 false；完成后 status 为 completed、assigneeId 为 W1、overdue 为 false；submitterId 仍为 A、submitTime 仍为 T0

## Then 的子句（逐条判，不要合并）

1. 抢单后 D 的 status 为 assigned、assigneeId 为 W1、overdue 为 false
2. 处理中后 status 为 processing、assigneeId 为 W1、overdue 为 false
3. 完成后 status 为 completed、assigneeId 为 W1、overdue 为 false
4. submitterId 仍为 A、submitTime 仍为 T0

## 代码事实清单（脚本抽取，带行号）

- [行为] | { ok: true; id: number }（src/use-cases/submit-repair-order.ts:7）
- [行为] | { ok: false; code: 'INVALID_INPUT' | 'DAILY_LIMIT_EXCEEDED'; message: string };（src/use-cases/submit-repair-order.ts:8）
- [分支] if (!parsed.success) {（src/use-cases/submit-repair-order.ts:16）
- [行为] return { ok: false, code: 'INVALID_INPUT', message: `输入不合法（${detail}）` };（src/use-cases/submit-repair-order.ts:18）
- [分支] if (isDailyLimitReached(todayCount)) {（src/use-cases/submit-repair-order.ts:32）
- [行为] return { ok: false, code: 'DAILY_LIMIT_EXCEEDED', message: DAILY_LIMIT_MESSAGE };（src/use-cases/submit-repair-order.ts:33）
- [副作用] const saved = await repo.save(（src/use-cases/submit-repair-order.ts:36）
- [副作用] repo.create({（src/use-cases/submit-repair-order.ts:37）
- [行为] status: 'pending',（src/use-cases/submit-repair-order.ts:39）
- [行为] return { ok: true, id: saved.id };（src/use-cases/submit-repair-order.ts:43）
- [行为] | { ok: true }（src/use-cases/cancel-repair-order.ts:14）
- [行为] | { ok: false; code: 'INVALID_INPUT' | 'CANCEL_NOT_ALLOWED'; message: string };（src/use-cases/cancel-repair-order.ts:15）
- [分支] if (!parsed.success) {（src/use-cases/cancel-repair-order.ts:22）
- [行为] return { ok: false, code: 'INVALID_INPUT', message: `输入不合法（${detail}）` };（src/use-cases/cancel-repair-order.ts:24）
- [副作用] const order = await repo.findOneBy({ id: orderId });（src/use-cases/cancel-repair-order.ts:28）
- [分支] if (!order || !canCancelOrder(order, studentId)) {（src/use-cases/cancel-repair-order.ts:29）
- [行为] return { ok: false, code: CANCEL_NOT_ALLOWED_CODE, message: CANCEL_NOT_ALLOWED_MESSAGE };（src/use-cases/cancel-repair-order.ts:30）
- [副作用] await repo.delete(order.id);（src/use-cases/cancel-repair-order.ts:32）
- [行为] return { ok: true };（src/use-cases/cancel-repair-order.ts:33）
- [行为] | { ok: true }（src/use-cases/grab-repair-order.ts:18）
- [行为] ok: false;（src/use-cases/grab-repair-order.ts:20）
- [行为] code: 'INVALID_INPUT' | 'ORDER_NOT_FOUND' | 'ORDER_ALREADY_TAKEN';（src/use-cases/grab-repair-order.ts:21）
- [分支] if (!parsed.success) {（src/use-cases/grab-repair-order.ts:30）
- [行为] return { ok: false, code: 'INVALID_INPUT', message: `输入不合法（${detail}）` };（src/use-cases/grab-repair-order.ts:32）
- [副作用] const existing = await repo.findOneBy({ id: orderId });（src/use-cases/grab-repair-order.ts:36）
- [分支] if (!existing) {（src/use-cases/grab-repair-order.ts:37）
- [行为] return { ok: false, code: ORDER_NOT_FOUND_CODE, message: ORDER_NOT_FOUND_MESSAGE };（src/use-cases/grab-repair-order.ts:38）
- [分支] if (!canGrabOrder(existing.status)) {（src/use-cases/grab-repair-order.ts:40）
- [行为] return { ok: false, code: ORDER_ALREADY_TAKEN_CODE, message: ORDER_ALREADY_TAKEN_MESSAGE };（src/use-cases/grab-repair-order.ts:41）
- [行为] .set({ status: GRAB_TO_STATUS, assigneeId: workerId })（src/use-cases/grab-repair-order.ts:46）
- [分支] if (result.affected === 1) {（src/use-cases/grab-repair-order.ts:50）
- [行为] return { ok: true };（src/use-cases/grab-repair-order.ts:51）
- [行为] return { ok: false, code: ORDER_ALREADY_TAKEN_CODE, message: ORDER_ALREADY_TAKEN_MESSAGE };（src/use-cases/grab-repair-order.ts:53）
- [行为] | { ok: true }（src/use-cases/update-repair-order-status.ts:19）
- [行为] ok: false;（src/use-cases/update-repair-order-status.ts:21）
- [行为] code: 'INVALID_INPUT' | 'ORDER_NOT_FOUND' | 'NOT_ASSIGNEE' | 'INVALID_STATUS_TRANSITION';（src/use-cases/update-repair-order-status.ts:22）
- [分支] if (!parsed.success) {（src/use-cases/update-repair-order-status.ts:31）
- [行为] return { ok: false, code: 'INVALID_INPUT', message: `输入不合法（${detail}）` };（src/use-cases/update-repair-order-status.ts:33）
- [副作用] const existing = await repo.findOneBy({ id: orderId });（src/use-cases/update-repair-order-status.ts:37）
- [分支] if (!existing) {（src/use-cases/update-repair-order-status.ts:38）
- [行为] return { ok: false, code: ORDER_NOT_FOUND_CODE, message: ORDER_NOT_FOUND_MESSAGE };（src/use-cases/update-repair-order-status.ts:39）
- [分支] if (!isAssignee(existing, workerId)) {（src/use-cases/update-repair-order-status.ts:41）
- [行为] return { ok: false, code: NOT_ASSIGNEE_CODE, message: NOT_ASSIGNEE_MESSAGE };（src/use-cases/update-repair-order-status.ts:42）
- [分支] if (!canTransitionStatus(existing.status, nextStatus)) {（src/use-cases/update-repair-order-status.ts:44）
- [行为] ok: false,（src/use-cases/update-repair-order-status.ts:46）
- [行为] code: INVALID_STATUS_TRANSITION_CODE,（src/use-cases/update-repair-order-status.ts:47）
- [行为] await repo.update(existing.id, { status: nextStatus });（src/use-cases/update-repair-order-status.ts:51）
- [副作用] await repo.update(existing.id, { status: nextStatus });（src/use-cases/update-repair-order-status.ts:51）
- [行为] return { ok: true };（src/use-cases/update-repair-order-status.ts:52）
- [行为] status: string;（src/domain/cancel-policy.ts:6）
- [分支] if (order.submitterId !== studentId) return false;（src/domain/cancel-policy.ts:10）
- [拒绝] if (order.submitterId !== studentId) return false;（src/domain/cancel-policy.ts:10）
- [分支] if (order.status !== 'pending') return false;（src/domain/cancel-policy.ts:11）
- [拒绝] if (order.status !== 'pending') return false;（src/domain/cancel-policy.ts:11）
- [行为] export function canGrabOrder(status: string): boolean {（src/domain/grab-policy.ts:10）
- [行为] export function isOverdue(order: { status: string; submitTime: string }, now: Date): boolean {（src/domain/timeout-policy.ts:4）
- [分支] if (order.status !== 'pending') return false;（src/domain/timeout-policy.ts:5）
- [拒绝] if (order.status !== 'pending') return false;（src/domain/timeout-policy.ts:5）
- [拒绝] | { ok: false; code: 'INVALID_INPUT' | 'DAILY_LIMIT_EXCEEDED'; message: string };（src/use-cases/submit-repair-order.ts:8）
- [拒绝] return { ok: false, code: 'INVALID_INPUT', message: `输入不合法（${detail}）` };（src/use-cases/submit-repair-order.ts:18）
- [拒绝] | { ok: false; code: 'INVALID_INPUT' | 'CANCEL_NOT_ALLOWED'; message: string };（src/use-cases/cancel-repair-order.ts:15）
- [拒绝] return { ok: false, code: 'INVALID_INPUT', message: `输入不合法（${detail}）` };（src/use-cases/cancel-repair-order.ts:24）
- [拒绝] code: 'INVALID_INPUT' | 'ORDER_NOT_FOUND' | 'ORDER_ALREADY_TAKEN';（src/use-cases/grab-repair-order.ts:21）
- [拒绝] return { ok: false, code: 'INVALID_INPUT', message: `输入不合法（${detail}）` };（src/use-cases/grab-repair-order.ts:32）
- [拒绝] code: 'INVALID_INPUT' | 'ORDER_NOT_FOUND' | 'NOT_ASSIGNEE' | 'INVALID_STATUS_TRANSITION';（src/use-cases/update-repair-order-status.ts:22）
- [拒绝] return { ok: false, code: 'INVALID_INPUT', message: `输入不合法（${detail}）` };（src/use-cases/update-repair-order-status.ts:33）
- [拒绝] code: INVALID_STATUS_TRANSITION_CODE,（src/use-cases/update-repair-order-status.ts:47）

## 脚本读不懂的点

- 动态取属性：脚本看不出取的是哪个分支（src/infra/data-source.ts:8）

## 输出格式（严格）

只输出一张表，一行一个子句，最后一行给结论：

| Then 子句 | 代码证据 | 判定 | 说明 |
|---|---|---|---|
| （照抄子句原文） | file:line 或"清单内无" | 覆盖 / 多出 / 缺失 / 无法判断 | 一句话 |

结论：一致 / 有缺口（写明哪几条）/ 无法判断

判定含义：**覆盖**=清单里有对应证据；**多出**=实现有清单外行为与判据无关但有影响；
**缺失**=判据要求但清单里找不到；**无法判断**=清单不足以判断（不是"看起来应该没问题"）。
