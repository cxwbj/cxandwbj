import { describe, expect, it } from 'vitest';
import {
  DAILY_LIMIT_MESSAGE,
  DAILY_ORDER_LIMIT,
  isDailyLimitReached,
  localDayRange,
} from '../../src/domain/daily-limit';

describe('每日报修限额', () => {
  it('上限为 3 张，提示语与需求一致', () => {
    expect(DAILY_ORDER_LIMIT).toBe(3);
    expect(DAILY_LIMIT_MESSAGE).toBe('今日报修已达上限（每天最多 3 张）');
  });

  it('当日已提交 2 张时未达上限（还允许提交）', () => {
    expect(isDailyLimitReached(2)).toBe(false);
  });

  it('当日已提交 3 张时达到上限（第 4 张会被拒）', () => {
    expect(isDailyLimitReached(3)).toBe(true);
  });
});

describe('本地自然日时间窗', () => {
  it('当天 10:30 的时间窗是 [当日 0 点, 次日 0 点)', () => {
    const { start, end } = localDayRange(new Date(2026, 11, 28, 10, 30, 0, 0));
    expect(start.getTime()).toBe(new Date(2026, 11, 28, 0, 0, 0, 0).getTime());
    expect(end.getTime()).toBe(new Date(2026, 11, 29, 0, 0, 0, 0).getTime());
  });

  it('23:59:59.999 仍属于当天', () => {
    const { start, end } = localDayRange(new Date(2026, 11, 28, 23, 59, 59, 999));
    expect(start.getTime()).toBe(new Date(2026, 11, 28, 0, 0, 0, 0).getTime());
    expect(end.getTime()).toBe(new Date(2026, 11, 29, 0, 0, 0, 0).getTime());
  });

  it('跨月边界：12 月 31 日 0 点的次日是次年 1 月 1 日 0 点', () => {
    const { start, end } = localDayRange(new Date(2026, 11, 31, 0, 0, 0, 0));
    expect(start.getTime()).toBe(new Date(2026, 11, 31, 0, 0, 0, 0).getTime());
    expect(end.getTime()).toBe(new Date(2027, 0, 1, 0, 0, 0, 0).getTime());
  });
});
