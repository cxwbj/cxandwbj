import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { createApp, type App } from '../src/app';
import { RepairOrder } from '../src/entities/RepairOrder';

describe('维修工更新工单状态（AC-1.5）', () => {
  let app: App;

  beforeEach(async () => {
    app = await createApp(':memory:');
  });

  afterEach(async () => {
    await app.close();
  });

  it('AC-1.5.1 维修工把自己接的已接单工单更新为处理中 @ac AC-1.5.1', async () => {
    const submitted = await app.submitRepairOrder({ submitterId: 'A', building: '1', room: '101', description: '台灯不亮' });
    expect(submitted.ok).toBe(true);
    if (!submitted.ok) return;
    const grabbed = await app.grabRepairOrder({ workerId: 'W1', orderId: submitted.id });
    expect(grabbed.ok).toBe(true);
    const repo = app.dataSource.getRepository(RepairOrder);
    const before = await repo.findOneBy({ id: submitted.id });
    expect(before).not.toBeNull();

    const result = await app.updateRepairOrderStatus({ workerId: 'W1', orderId: submitted.id, nextStatus: 'processing' });

    expect(result.ok).toBe(true);
    const row = await repo.findOneBy({ id: submitted.id });
    expect(row).not.toBeNull();
    expect(row!.status).toBe('processing');
    expect(row!.assigneeId).toBe('W1');
    expect(row!.submitterId).toBe('A');
    expect(row!.building).toBe(before!.building);
    expect(row!.room).toBe(before!.room);
    expect(row!.description).toBe(before!.description);
    expect(row!.submitTime).toBe(before!.submitTime);
  });

  it('AC-1.5.2 维修工把自己处理中的工单更新为已完成 @ac AC-1.5.2', async () => {
    const submitted = await app.submitRepairOrder({ submitterId: 'A', building: '2', room: '202', description: '水龙头漏水' });
    expect(submitted.ok).toBe(true);
    if (!submitted.ok) return;
    expect((await app.grabRepairOrder({ workerId: 'W1', orderId: submitted.id })).ok).toBe(true);
    expect((await app.updateRepairOrderStatus({ workerId: 'W1', orderId: submitted.id, nextStatus: 'processing' })).ok).toBe(true);
    const repo = app.dataSource.getRepository(RepairOrder);
    const before = await repo.findOneBy({ id: submitted.id });
    expect(before).not.toBeNull();

    const result = await app.updateRepairOrderStatus({ workerId: 'W1', orderId: submitted.id, nextStatus: 'completed' });

    expect(result.ok).toBe(true);
    const row = await repo.findOneBy({ id: submitted.id });
    expect(row).not.toBeNull();
    expect(row!.status).toBe('completed');
    expect(row!.assigneeId).toBe('W1');
    expect(row!.submitterId).toBe('A');
    expect(row!.building).toBe(before!.building);
    expect(row!.room).toBe(before!.room);
    expect(row!.description).toBe(before!.description);
    expect(row!.submitTime).toBe(before!.submitTime);
  });

  it('AC-1.5.3 维修工更新非自己接的工单被拒且数据不变 @ac AC-1.5.3', async () => {
    const e = await app.submitRepairOrder({ submitterId: 'A', building: '3', room: '301', description: '门锁松动' });
    expect(e.ok).toBe(true);
    if (!e.ok) return;
    const f = await app.submitRepairOrder({ submitterId: 'A', building: '3', room: '302', description: '窗玻璃裂了' });
    expect(f.ok).toBe(true);
    if (!f.ok) return;
    expect((await app.grabRepairOrder({ workerId: 'W1', orderId: e.id })).ok).toBe(true);
    expect((await app.grabRepairOrder({ workerId: 'W1', orderId: f.id })).ok).toBe(true);
    expect((await app.updateRepairOrderStatus({ workerId: 'W1', orderId: f.id, nextStatus: 'processing' })).ok).toBe(true);

    const r1 = await app.updateRepairOrderStatus({ workerId: 'W2', orderId: e.id, nextStatus: 'processing' });
    const r2 = await app.updateRepairOrderStatus({ workerId: 'W2', orderId: f.id, nextStatus: 'completed' });

    for (const r of [r1, r2]) {
      expect(r.ok).toBe(false);
      if (r.ok) continue;
      expect(r.code).toBe('NOT_ASSIGNEE');
      expect(r.message).toBe('只能更新自己接的工单');
    }
    const repo = app.dataSource.getRepository(RepairOrder);
    const eRow = await repo.findOneBy({ id: e.id });
    expect(eRow).not.toBeNull();
    expect(eRow!.status).toBe('assigned');
    expect(eRow!.assigneeId).toBe('W1');
    const fRow = await repo.findOneBy({ id: f.id });
    expect(fRow).not.toBeNull();
    expect(fRow!.status).toBe('processing');
    expect(fRow!.assigneeId).toBe('W1');
  });

  it('AC-1.5.4 非法状态流转（跳步 / 倒退 / 改已完成的单）被拒且数据不变 @ac AC-1.5.4', async () => {
    const mk = async (description: string) => {
      const submitted = await app.submitRepairOrder({ submitterId: 'A', building: '4', room: '401', description });
      expect(submitted.ok).toBe(true);
      if (!submitted.ok) throw new Error('提交报修失败');
      expect((await app.grabRepairOrder({ workerId: 'W1', orderId: submitted.id })).ok).toBe(true);
      return submitted.id;
    };
    const e1 = await mk('跳步单');
    const e2 = await mk('倒退单');
    const e3 = await mk('已完成单');
    expect((await app.updateRepairOrderStatus({ workerId: 'W1', orderId: e2, nextStatus: 'processing' })).ok).toBe(true);
    expect((await app.updateRepairOrderStatus({ workerId: 'W1', orderId: e3, nextStatus: 'processing' })).ok).toBe(true);
    expect((await app.updateRepairOrderStatus({ workerId: 'W1', orderId: e3, nextStatus: 'completed' })).ok).toBe(true);

    const r1 = await app.updateRepairOrderStatus({ workerId: 'W1', orderId: e1, nextStatus: 'completed' });
    const r2 = await app.updateRepairOrderStatus({ workerId: 'W1', orderId: e2, nextStatus: 'assigned' });
    const r3 = await app.updateRepairOrderStatus({ workerId: 'W1', orderId: e3, nextStatus: 'processing' });

    for (const r of [r1, r2, r3]) {
      expect(r.ok).toBe(false);
      if (r.ok) continue;
      expect(r.code).toBe('INVALID_STATUS_TRANSITION');
      expect(r.message).toBe('当前状态不允许该操作');
    }
    const repo = app.dataSource.getRepository(RepairOrder);
    const row1 = await repo.findOneBy({ id: e1 });
    expect(row1).not.toBeNull();
    expect(row1!.status).toBe('assigned');
    expect(row1!.assigneeId).toBe('W1');
    const row2 = await repo.findOneBy({ id: e2 });
    expect(row2).not.toBeNull();
    expect(row2!.status).toBe('processing');
    expect(row2!.assigneeId).toBe('W1');
    const row3 = await repo.findOneBy({ id: e3 });
    expect(row3).not.toBeNull();
    expect(row3!.status).toBe('completed');
    expect(row3!.assigneeId).toBe('W1');
  });

  it('AC-1.5.5 维修工更新不存在的工单被拒且库无变化 @ac AC-1.5.5', async () => {
    const submitted = await app.submitRepairOrder({ submitterId: 'A', building: '5', room: '501', description: '灯管闪烁' });
    expect(submitted.ok).toBe(true);
    if (!submitted.ok) return;
    const repo = app.dataSource.getRepository(RepairOrder);
    const countBefore = await repo.count();

    const result = await app.updateRepairOrderStatus({ workerId: 'W1', orderId: 99999, nextStatus: 'processing' });

    expect(result.ok).toBe(false);
    if (result.ok) return;
    expect(result.code).toBe('ORDER_NOT_FOUND');
    expect(result.message).toBe('工单不存在');
    expect(await repo.count()).toBe(countBefore);
    expect(await repo.findOneBy({ id: 99999 })).toBeNull();
    const row = await repo.findOneBy({ id: submitted.id });
    expect(row).not.toBeNull();
    expect(row!.status).toBe('pending');
    expect(row!.assigneeId).toBeNull();
  });
});
