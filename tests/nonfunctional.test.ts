import { describe, expect, it } from 'vitest';
import { performance } from 'node:perf_hooks';
import { rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { createApp } from '../src/app';
import { RepairOrder } from '../src/entities/RepairOrder';

describe('非功能需求（PRD §7）', () => {
  it('§7 响应时间：单次本地调用（提交 / 列表）< 500 ms', async () => {
    const app = await createApp(':memory:');
    try {
      expect((await app.submitRepairOrder({ submitterId: 'W', building: '1', room: '100', description: '预热' })).ok).toBe(true);

      const t0 = performance.now();
      const submitted = await app.submitRepairOrder({ submitterId: 'A', building: '1', room: '101', description: '台灯不亮' });
      const submitMs = performance.now() - t0;

      const t1 = performance.now();
      const list = await app.listRepairOrdersBySubmitter('A');
      const listMs = performance.now() - t1;

      expect(submitted.ok).toBe(true);
      expect(list).toHaveLength(1);
      expect(submitMs).toBeLessThan(500);
      expect(listMs).toBeLessThan(500);
    } finally {
      await app.close();
    }
  });

  it('§7 数据量：单表 1000 条工单仍可查询', async () => {
    const app = await createApp(':memory:');
    try {
      const repo = app.dataSource.getRepository(RepairOrder);
      const base = new Date(2026, 11, 30, 10, 0, 0).getTime();
      const rows = Array.from({ length: 1000 }, (_, i) => ({
        submitterId: `S${i % 10}`,
        building: '1',
        room: String(100 + (i % 50)),
        description: `批量工单 ${i}`,
        status: 'pending',
        submitTime: new Date(base - i * 60 * 1000).toISOString(),
        assigneeId: null,
      }));
      await repo.insert(rows);
      expect(await repo.count()).toBe(1000);

      const orders = await app.listRepairOrdersBySubmitter('S0');
      expect(orders).toHaveLength(100);
      expect(orders.every((o) => o.submitterId === 'S0')).toBe(true);
      expect(new Set(orders.map((o) => o.description)).size).toBe(100);
      expect(orders.map((o) => o.id)).toEqual([...orders.map((o) => o.id)].sort((a, b) => a - b));
    } finally {
      await app.close();
    }
  });

  it('§7 持久化：SQLite 文件库关闭重开后数据仍在，当日限额也保留', async () => {
    const dbFile = join(tmpdir(), `sd-training-g03-nfr-${process.pid}-${Date.now()}.db`);
    const now = new Date(2026, 11, 30, 10, 0, 0);
    try {
      const app1 = await createApp(dbFile, { now: () => new Date(now) });
      try {
        for (let i = 1; i <= 3; i++) {
          const r = await app1.submitRepairOrder({ submitterId: 'A', building: '1', room: '101', description: `第 ${i} 张报修` });
          expect(r.ok).toBe(true);
        }
      } finally {
        await app1.close();
      }

      const app2 = await createApp(dbFile, { now: () => new Date(now) });
      try {
        const orders = await app2.listRepairOrdersBySubmitter('A');
        expect(orders).toHaveLength(3);
        expect(orders.map((o) => o.description)).toEqual(['第 1 张报修', '第 2 张报修', '第 3 张报修']);
        expect(orders.every((o) => o.status === 'pending' && o.submitterId === 'A')).toBe(true);

        const fourth = await app2.submitRepairOrder({ submitterId: 'A', building: '1', room: '101', description: '第 4 张报修' });
        expect(fourth.ok).toBe(false);
        if (!fourth.ok) expect(fourth.code).toBe('DAILY_LIMIT_EXCEEDED');
      } finally {
        await app2.close();
      }
    } finally {
      for (const suffix of ['', '-wal', '-shm']) rmSync(dbFile + suffix, { force: true });
    }
  });

  it('§7 时间：跨天计数重置（注入时钟，不依赖真实等待）', async () => {
    let now = new Date(2026, 11, 30, 23, 59, 0);
    const app = await createApp(':memory:', { now: () => new Date(now) });
    try {
      for (let i = 1; i <= 3; i++) {
        const r = await app.submitRepairOrder({ submitterId: 'A', building: '1', room: '101', description: `第 ${i} 张报修` });
        expect(r.ok).toBe(true);
      }
      const fourth = await app.submitRepairOrder({ submitterId: 'A', building: '1', room: '101', description: '当日第 4 张' });
      expect(fourth.ok).toBe(false);
      if (!fourth.ok) expect(fourth.code).toBe('DAILY_LIMIT_EXCEEDED');

      now = new Date(2026, 11, 31, 0, 0, 0);
      const nextDay = await app.submitRepairOrder({ submitterId: 'A', building: '1', room: '101', description: '跨天第 1 张' });
      expect(nextDay.ok).toBe(true);

      const orders = await app.listRepairOrdersBySubmitter('A');
      expect(orders).toHaveLength(4);
      expect(orders.filter((o) => o.description === '跨天第 1 张')).toHaveLength(1);
    } finally {
      await app.close();
    }
  });

  it('§7 安全：列表按提交人隔离，不泄露他人数据', async () => {
    const app = await createApp(':memory:');
    try {
      const a = await app.submitRepairOrder({ submitterId: 'A', building: '1', room: '101', description: '台灯不亮' });
      const b = await app.submitRepairOrder({ submitterId: 'B', building: '2', room: '202', description: '水龙头漏水' });
      expect(a.ok && b.ok).toBe(true);
      if (!a.ok || !b.ok) return;

      const listA = await app.listRepairOrdersBySubmitter('A');
      const listB = await app.listRepairOrdersBySubmitter('B');
      expect(listA.map((o) => o.id)).toEqual([a.id]);
      expect(listB.map((o) => o.id)).toEqual([b.id]);
    } finally {
      await app.close();
    }
  });
});
