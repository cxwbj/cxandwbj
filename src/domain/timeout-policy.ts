export const TIMEOUT_HOURS = 48;
export const TIMEOUT_MS = TIMEOUT_HOURS * 60 * 60 * 1000;

export function isOverdue(order: { status: string; submitTime: string }, now: Date): boolean {
  if (order.status !== 'pending') return false;
  return now.getTime() - new Date(order.submitTime).getTime() >= TIMEOUT_MS;
}
