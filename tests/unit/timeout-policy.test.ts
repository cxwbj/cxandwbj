import { describe, expect, it } from 'vitest';
import { TIMEOUT_HOURS, TIMEOUT_MS, isOverdue } from '../../src/domain/timeout-policy';

const HOUR_MS = 60 * 60 * 1000;
const NOW = new Date(Date.UTC(2026, 11, 28, 2, 0, 0));

describe('工单超时判定（isOverdue）', () => {
  it('阈值常量为 48 小时', () => {
    expect(TIMEOUT_HOURS).toBe(48);
    expect(TIMEOUT_MS).toBe(48 * HOUR_MS);
  });

  it('待受理 47h59m 不算超时，48h 整起算超时', () => {
    expect(isOverdue({ status: 'pending', submitTime: new Date(NOW.getTime() - (48 * HOUR_MS - 60 * 1000)).toISOString() }, NOW)).toBe(false);
    expect(isOverdue({ status: 'pending', submitTime: new Date(NOW.getTime() - 48 * HOUR_MS).toISOString() }, NOW)).toBe(true);
    expect(isOverdue({ status: 'pending', submitTime: new Date(NOW.getTime() - 49 * HOUR_MS).toISOString() }, NOW)).toBe(true);
    expect(isOverdue({ status: 'pending', submitTime: NOW.toISOString() }, NOW)).toBe(false);
  });

  it('只有待受理（pending）才可能超时：已接单 / 处理中 / 已完成即使 72h 也是 false', () => {
    const old = new Date(NOW.getTime() - 72 * HOUR_MS).toISOString();
    for (const status of ['assigned', 'processing', 'completed']) {
      expect(isOverdue({ status, submitTime: old }, NOW)).toBe(false);
    }
    expect(isOverdue({ status: 'pending', submitTime: old }, NOW)).toBe(true);
  });

  it('submitTime 非法按未超时处理', () => {
    expect(isOverdue({ status: 'pending', submitTime: 'not-a-date' }, NOW)).toBe(false);
  });
});
