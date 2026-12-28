import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { createApp, type App } from '../src/app';
import { RepairOrder } from '../src/entities/RepairOrder';

const HOUR_MS = 60 * 60 * 1000;

describe('工单超时与端到端整合（AC-1.4）', () => {
  let app: App;
  let now: Date;

  beforeEach(async () => {
    now = new Date(2026, 11, 28, 10, 0, 0);
    app = await createApp(':memory:', { now: () => new Date(now) });
  });

  afterEach(async () => {
    await app.close();
  });

  it('AC-1.4.1 待受理 47h59m 不显示已超时、48h 起显示已超时且不写库 @ac AC-1.4.1', async () => {
    const submitted = await app.submitRepairOrder({ submitterId: 'A', building: '1', room: '101', description: '台灯不亮' });
    expect(submitted.ok).toBe(true);
    if (!submitted.ok) return;
    const t0 = now.getTime();
    const atSubmit = await app.listRepairOrdersBySubmitter('A');
    expect(atSubmit).toHaveLength(1);
    expect(atSubmit[0].overdue).toBe(false);

    now = new Date(t0 + 47 * HOUR_MS + 59 * 60 * 1000);
    const before48h = await app.listRepairOrdersBySubmitter('A');
    expect(before48h[0].overdue).toBe(false);

    now = new Date(t0 + 48 * HOUR_MS);
    const at48h = await app.listRepairOrdersBySubmitter('A');
    expect(at48h[0].id).toBe(submitted.id);
    expect(at48h[0].overdue).toBe(true);
    expect(at48h[0].status).toBe('pending');
    expect(at48h[0].assigneeId).toBeNull();

    const repo = app.dataSource.getRepository(RepairOrder);
    const row = await repo.findOneBy({ id: submitted.id });
    expect(row).not.toBeNull();
    expect(row!.status).toBe('pending');
    expect(row!.assigneeId).toBeNull();
  });

  it('AC-1.4.2 已超时的待受理单仍可被抢并走完处理中→已完成，被抢后不再显示已超时 @ac AC-1.4.2', async () => {
    const submitted = await app.submitRepairOrder({ submitterId: 'A', building: '2', room: '202', description: '水龙头漏水' });
    expect(submitted.ok).toBe(true);
    if (!submitted.ok) return;
    const t0Iso = now.toISOString();
    now = new Date(now.getTime() + 49 * HOUR_MS);

    const beforeGrab = await app.listRepairOrdersBySubmitter('A');
    expect(beforeGrab[0].overdue).toBe(true);

    expect((await app.grabRepairOrder({ workerId: 'W1', orderId: submitted.id })).ok).toBe(true);
    const assigned = await app.listRepairOrdersBySubmitter('A');
    expect(assigned[0].status).toBe('assigned');
    expect(assigned[0].assigneeId).toBe('W1');
    expect(assigned[0].overdue).toBe(false);

    expect((await app.updateRepairOrderStatus({ workerId: 'W1', orderId: submitted.id, nextStatus: 'processing' })).ok).toBe(true);
    const processing = await app.listRepairOrdersBySubmitter('A');
    expect(processing[0].status).toBe('processing');
    expect(processing[0].assigneeId).toBe('W1');
    expect(processing[0].overdue).toBe(false);

    expect((await app.updateRepairOrderStatus({ workerId: 'W1', orderId: submitted.id, nextStatus: 'completed' })).ok).toBe(true);
    const completed = await app.listRepairOrdersBySubmitter('A');
    expect(completed[0].status).toBe('completed');
    expect(completed[0].assigneeId).toBe('W1');
    expect(completed[0].overdue).toBe(false);
    expect(completed[0].submitterId).toBe('A');
    expect(completed[0].submitTime).toBe(t0Iso);
  });

  it('AC-1.4.3 非待受理（已接单 / 处理中 / 已完成）的旧单不显示已超时 @ac AC-1.4.3', async () => {
    const e1 = await app.submitRepairOrder({ submitterId: 'A', building: '3', room: '301', description: '门锁松动' });
    const e2 = await app.submitRepairOrder({ submitterId: 'A', building: '3', room: '302', description: '窗玻璃裂了' });
    const e3 = await app.submitRepairOrder({ submitterId: 'A', building: '3', room: '303', description: '灯管闪烁' });
    const d = await app.submitRepairOrder({ submitterId: 'B', building: '4', room: '401', description: '空调不制冷' });
    expect(e1.ok && e2.ok && e3.ok && d.ok).toBe(true);
    if (!e1.ok || !e2.ok || !e3.ok || !d.ok) return;
    expect((await app.grabRepairOrder({ workerId: 'W1', orderId: e1.id })).ok).toBe(true);
    expect((await app.grabRepairOrder({ workerId: 'W1', orderId: e2.id })).ok).toBe(true);
    expect((await app.grabRepairOrder({ workerId: 'W1', orderId: e3.id })).ok).toBe(true);
    expect((await app.updateRepairOrderStatus({ workerId: 'W1', orderId: e2.id, nextStatus: 'processing' })).ok).toBe(true);
    expect((await app.updateRepairOrderStatus({ workerId: 'W1', orderId: e3.id, nextStatus: 'processing' })).ok).toBe(true);
    expect((await app.updateRepairOrderStatus({ workerId: 'W1', orderId: e3.id, nextStatus: 'completed' })).ok).toBe(true);

    now = new Date(now.getTime() + 72 * HOUR_MS);
    const ordersA = await app.listRepairOrdersBySubmitter('A');
    expect(ordersA).toHaveLength(3);
    expect(ordersA.map((o) => [o.id, o.status, o.overdue])).toEqual([
      [e1.id, 'assigned', false],
      [e2.id, 'processing', false],
      [e3.id, 'completed', false],
    ]);
    expect(ordersA.every((o) => o.assigneeId === 'W1')).toBe(true);

    const ordersB = await app.listRepairOrdersBySubmitter('B');
    expect(ordersB).toHaveLength(1);
    expect(ordersB[0].id).toBe(d.id);
    expect(ordersB[0].status).toBe('pending');
    expect(ordersB[0].overdue).toBe(true);
  });

  it('AC-1.4.4 端到端全流程回归：提交→撤销→抢单→越权被拒→处理中→已完成 @ac AC-1.4.4', async () => {
    const o1 = await app.submitRepairOrder({ submitterId: 'A', building: '5', room: '501', description: '台灯不亮' });
    const o2 = await app.submitRepairOrder({ submitterId: 'A', building: '5', room: '502', description: '水龙头漏水' });
    expect(o1.ok && o2.ok).toBe(true);
    if (!o1.ok || !o2.ok) return;
    const t0Iso = now.toISOString();

    expect((await app.cancelRepairOrder({ studentId: 'A', orderId: o2.id })).ok).toBe(true);
    expect((await app.grabRepairOrder({ workerId: 'W1', orderId: o1.id })).ok).toBe(true);

    const intruder = await app.updateRepairOrderStatus({ workerId: 'W2', orderId: o1.id, nextStatus: 'processing' });
    expect(intruder.ok).toBe(false);
    if (intruder.ok) return;
    expect(intruder.code).toBe('NOT_ASSIGNEE');
    expect(intruder.message).toBe('只能更新自己接的工单');

    expect((await app.updateRepairOrderStatus({ workerId: 'W1', orderId: o1.id, nextStatus: 'processing' })).ok).toBe(true);
    expect((await app.updateRepairOrderStatus({ workerId: 'W1', orderId: o1.id, nextStatus: 'completed' })).ok).toBe(true);

    now = new Date(now.getTime() + 72 * HOUR_MS);
    const orders = await app.listRepairOrdersBySubmitter('A');
    expect(orders).toHaveLength(1);
    expect(orders[0].id).toBe(o1.id);
    expect(orders[0].status).toBe('completed');
    expect(orders[0].assigneeId).toBe('W1');
    expect(orders[0].submitTime).toBe(t0Iso);
    expect(orders[0].overdue).toBe(false);
  });
});
