import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { createApp, type App } from '../src/app';
import { RepairOrder } from '../src/entities/RepairOrder';

describe('维修工抢单（AC-1.2）', () => {
  let app: App;

  beforeEach(async () => {
    app = await createApp(':memory:');
  });

  afterEach(async () => {
    await app.close();
  });

  it('AC-1.2.1 维修工抢待受理工单成功后状态变为已接单并绑定该维修工 @ac AC-1.2.1', async () => {
    const submitted = await app.submitRepairOrder({ submitterId: 'A', building: '1', room: '101', description: '台灯不亮' });
    expect(submitted.ok).toBe(true);
    if (!submitted.ok) return;

    const result = await app.grabRepairOrder({ workerId: 'W1', orderId: submitted.id });

    expect(result.ok).toBe(true);
    const repo = app.dataSource.getRepository(RepairOrder);
    const row = await repo.findOneBy({ id: submitted.id });
    expect(row).not.toBeNull();
    expect(row!.status).toBe('assigned');
    expect(row!.assigneeId).toBe('W1');
    expect(row!.submitterId).toBe('A');
  });

  it('AC-1.2.2 10 个维修工并发抢同一张单恰好 1 人成功 9 人被拒 @ac AC-1.2.2', async () => {
    const submitted = await app.submitRepairOrder({ submitterId: 'A', building: '1', room: '101', description: '空调不制冷' });
    expect(submitted.ok).toBe(true);
    if (!submitted.ok) return;

    const workers = Array.from({ length: 10 }, (_, i) => `W${i + 1}`);
    const results = await Promise.all(
      workers.map((workerId) => app.grabRepairOrder({ workerId, orderId: submitted.id })),
    );

    const winners = results.filter((r) => r.ok);
    expect(winners).toHaveLength(1);
    const rejected = results.filter((r) => !r.ok);
    expect(rejected).toHaveLength(9);
    for (const r of rejected) {
      if (r.ok) continue;
      expect(r.code).toBe('ORDER_ALREADY_TAKEN');
      expect(r.message).toBe('工单已被抢走');
    }

    const winnerId = workers[results.findIndex((r) => r.ok)];
    const repo = app.dataSource.getRepository(RepairOrder);
    const row = await repo.findOneBy({ id: submitted.id });
    expect(row).not.toBeNull();
    expect(row!.status).toBe('assigned');
    expect(row!.assigneeId).toBe(winnerId);
  });

  it('AC-1.2.3 后到的维修工抢已被抢走的工单被拒且数据不变 @ac AC-1.2.3', async () => {
    const submitted = await app.submitRepairOrder({ submitterId: 'A', building: '1', room: '101', description: '水龙头漏水' });
    expect(submitted.ok).toBe(true);
    if (!submitted.ok) return;

    const grabbed = await app.grabRepairOrder({ workerId: 'W1', orderId: submitted.id });
    expect(grabbed.ok).toBe(true);

    const late = await app.grabRepairOrder({ workerId: 'W2', orderId: submitted.id });

    expect(late.ok).toBe(false);
    if (late.ok) return;
    expect(late.code).toBe('ORDER_ALREADY_TAKEN');
    expect(late.message).toBe('工单已被抢走');
    const repo = app.dataSource.getRepository(RepairOrder);
    const row = await repo.findOneBy({ id: submitted.id });
    expect(row).not.toBeNull();
    expect(row!.status).toBe('assigned');
    expect(row!.assigneeId).toBe('W1');
  });

  it('AC-1.2.4 抢处理中或已完成的工单被拒且数据不变 @ac AC-1.2.4', async () => {
    const repo = app.dataSource.getRepository(RepairOrder);
    const base = {
      submitterId: 'A',
      building: '3',
      room: '301',
      description: '窗玻璃裂了',
      assigneeId: 'W1',
      submitTime: new Date().toISOString(),
    };
    const processing = await repo.save(repo.create({ ...base, status: 'processing' }));
    const completed = await repo.save(repo.create({ ...base, description: '门锁松动', status: 'completed' }));

    const r1 = await app.grabRepairOrder({ workerId: 'W2', orderId: processing.id });
    const r2 = await app.grabRepairOrder({ workerId: 'W2', orderId: completed.id });

    for (const r of [r1, r2]) {
      expect(r.ok).toBe(false);
      if (r.ok) continue;
      expect(r.code).toBe('ORDER_ALREADY_TAKEN');
      expect(r.message).toBe('工单已被抢走');
    }
    const pRow = await repo.findOneBy({ id: processing.id });
    expect(pRow).not.toBeNull();
    expect(pRow!.status).toBe('processing');
    expect(pRow!.assigneeId).toBe('W1');
    const cRow = await repo.findOneBy({ id: completed.id });
    expect(cRow).not.toBeNull();
    expect(cRow!.status).toBe('completed');
    expect(cRow!.assigneeId).toBe('W1');
  });
});
