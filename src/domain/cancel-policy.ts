export const CANCEL_NOT_ALLOWED_CODE = 'CANCEL_NOT_ALLOWED';
export const CANCEL_NOT_ALLOWED_MESSAGE = '只能撤销自己待受理的工单';

export type CancelTarget = {
  submitterId: string;
  status: string;
};

export function canCancelOrder(order: CancelTarget, studentId: string): boolean {
  if (order.submitterId !== studentId) return false;
  if (order.status !== 'pending') return false;
  return true;
}
