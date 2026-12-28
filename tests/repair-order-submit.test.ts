import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { createApp, type App } from '../src/app';

describe('提交报修（AC-1.1 / AC-1.6）', () => {
  let app: App;

  beforeEach(async () => {
    app = await createApp(':memory:');
  });

  afterEach(async () => {
    await app.close();
  });

  it('AC-1.1 学生当日第 3 张报修单提交成功并以待受理状态入库 @ac AC-1.1', async () => {
    const first = await app.submitRepairOrder({ submitterId: 'A', building: '1', room: '101', description: '台灯不亮' });
    const second = await app.submitRepairOrder({ submitterId: 'A', building: '1', room: '101', description: '水龙头漏水' });
    expect(first.ok).toBe(true);
    expect(second.ok).toBe(true);

    const before = Date.now();
    const result = await app.submitRepairOrder({ submitterId: 'A', building: '1', room: '101', description: '空调不制冷' });
    const after = Date.now();

    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(typeof result.id).toBe('number');

    const myOrders = await app.listRepairOrdersBySubmitter('A');
    expect(myOrders).toHaveLength(3);
    expect(myOrders.map((o) => o.id)).toContain(result.id);

    const created = myOrders.find((o) => o.id === result.id);
    expect(created).toBeDefined();
    expect(created!.status).toBe('pending');
    expect(created!.submitterId).toBe('A');
    expect(created!.building).toBe('1');
    expect(created!.room).toBe('101');
    expect(created!.description).toBe('空调不制冷');

    const submitTime = new Date(created!.submitTime).getTime();
    expect(Number.isNaN(submitTime)).toBe(false);
    expect(submitTime).toBeGreaterThanOrEqual(before);
    expect(submitTime).toBeLessThanOrEqual(after);
  });

  it('AC-1.6 当日已提交 3 张后提交第 4 张被拒且库内无新增 @ac AC-1.6', async () => {
    for (let i = 1; i <= 3; i++) {
      const r = await app.submitRepairOrder({ submitterId: 'A', building: '1', room: '101', description: `第 ${i} 张报修` });
      expect(r.ok).toBe(true);
    }

    const result = await app.submitRepairOrder({ submitterId: 'A', building: '2', room: '203', description: '热水器不加热' });

    expect(result.ok).toBe(false);
    if (result.ok) return;
    expect(result.code).toBe('DAILY_LIMIT_EXCEEDED');
    expect(result.message).toBe('今日报修已达上限（每天最多 3 张）');

    const myOrders = await app.listRepairOrdersBySubmitter('A');
    expect(myOrders).toHaveLength(3);
    expect(myOrders.some((o) => o.description === '热水器不加热')).toBe(false);
  });
});
