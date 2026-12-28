import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { createApp, type App } from '../src/app';
import { RepairOrder } from '../src/entities/RepairOrder';

describe('撤销报修（AC-1.3）', () => {
  let app: App;

  beforeEach(async () => {
    app = await createApp(':memory:');
  });

  afterEach(async () => {
    await app.close();
  });

  it('AC-1.3.1 学生撤销自己的待受理工单后记录被物理删除且列表不再显示 @ac AC-1.3.1', async () => {
    const first = await app.submitRepairOrder({ submitterId: 'A', building: '1', room: '101', description: '台灯不亮' });
    const second = await app.submitRepairOrder({ submitterId: 'A', building: '1', room: '102', description: '门锁松动' });
    expect(first.ok).toBe(true);
    expect(second.ok).toBe(true);
    if (!first.ok || !second.ok) return;

    const result = await app.cancelRepairOrder({ studentId: 'A', orderId: second.id });

    expect(result.ok).toBe(true);
    const myOrders = await app.listRepairOrdersBySubmitter('A');
    expect(myOrders).toHaveLength(1);
    expect(myOrders.map((o) => o.id)).toEqual([first.id]);
    const rows = await app.dataSource.getRepository(RepairOrder).find({ order: { id: 'ASC' } });
    expect(rows.map((o) => o.id)).toEqual([first.id]);
  });

  it('AC-1.3.2 学生撤销他人的待受理工单被拒且数据不变 @ac AC-1.3.2', async () => {
    const orderA = await app.submitRepairOrder({ submitterId: 'A', building: '1', room: '101', description: '台灯不亮' });
    const orderB = await app.submitRepairOrder({ submitterId: 'B', building: '2', room: '202', description: '水龙头漏水' });
    expect(orderA.ok).toBe(true);
    expect(orderB.ok).toBe(true);
    if (!orderA.ok || !orderB.ok) return;

    const result = await app.cancelRepairOrder({ studentId: 'A', orderId: orderB.id });

    expect(result.ok).toBe(false);
    if (result.ok) return;
    expect(result.code).toBe('CANCEL_NOT_ALLOWED');
    expect(result.message).toBe('只能撤销自己待受理的工单');
    const ordersB = await app.listRepairOrdersBySubmitter('B');
    expect(ordersB).toHaveLength(1);
    expect(ordersB[0].id).toBe(orderB.id);
    expect(ordersB[0].status).toBe('pending');
    const ordersA = await app.listRepairOrdersBySubmitter('A');
    expect(ordersA.map((o) => o.id)).toEqual([orderA.id]);
  });

  it('AC-1.3.3 学生撤销自己已接单的工单被拒且状态不变 @ac AC-1.3.3', async () => {
    const repo = app.dataSource.getRepository(RepairOrder);
    const saved = await repo.save(
      repo.create({
        submitterId: 'A',
        building: '3',
        room: '301',
        description: '窗玻璃裂了',
        status: 'assigned',
        submitTime: new Date().toISOString(),
      }),
    );

    const result = await app.cancelRepairOrder({ studentId: 'A', orderId: saved.id });

    expect(result.ok).toBe(false);
    if (result.ok) return;
    expect(result.code).toBe('CANCEL_NOT_ALLOWED');
    expect(result.message).toBe('只能撤销自己待受理的工单');
    const myOrders = await app.listRepairOrdersBySubmitter('A');
    expect(myOrders).toHaveLength(1);
    expect(myOrders[0].id).toBe(saved.id);
    expect(myOrders[0].status).toBe('assigned');
    const row = await repo.findOneBy({ id: saved.id });
    expect(row).not.toBeNull();
    expect(row!.status).toBe('assigned');
  });

  it('AC-1.3.4 撤销后当日计数回退 1 并释放限额名额 @ac AC-1.3.4', async () => {
    const first = await app.submitRepairOrder({ submitterId: 'A', building: '1', room: '101', description: '第 1 张报修' });
    const second = await app.submitRepairOrder({ submitterId: 'A', building: '1', room: '101', description: '第 2 张报修' });
    const third = await app.submitRepairOrder({ submitterId: 'A', building: '1', room: '101', description: '第 3 张报修' });
    expect(first.ok && second.ok && third.ok).toBe(true);
    if (!first.ok || !second.ok || !third.ok) return;

    const revoked = await app.cancelRepairOrder({ studentId: 'A', orderId: third.id });
    expect(revoked.ok).toBe(true);

    const fourth = await app.submitRepairOrder({ submitterId: 'A', building: '1', room: '103', description: '撤销后补交的第 4 张' });
    expect(fourth.ok).toBe(true);
    if (!fourth.ok) return;

    const rejected = await app.submitRepairOrder({ submitterId: 'A', building: '1', room: '103', description: '超额的第 5 张' });
    expect(rejected.ok).toBe(false);
    if (rejected.ok) return;
    expect(rejected.code).toBe('DAILY_LIMIT_EXCEEDED');
    expect(rejected.message).toBe('今日报修已达上限（每天最多 3 张）');
    const myOrders = await app.listRepairOrdersBySubmitter('A');
    expect(myOrders.map((o) => o.id)).toEqual([first.id, second.id, fourth.id]);
  });
});
