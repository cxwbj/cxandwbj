export const DAILY_ORDER_LIMIT = 3;
export const DAILY_LIMIT_MESSAGE = '今日报修已达上限（每天最多 3 张）';

export function isDailyLimitReached(todayCount: number): boolean {
  return todayCount >= DAILY_ORDER_LIMIT;
}

export function localDayRange(now: Date): { start: Date; end: Date } {
  const start = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const end = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1);
  return { start, end };
}
