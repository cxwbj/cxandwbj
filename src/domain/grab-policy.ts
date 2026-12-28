export const GRAB_FROM_STATUS = 'pending';
export const GRAB_TO_STATUS = 'assigned';

export const ORDER_ALREADY_TAKEN_CODE = 'ORDER_ALREADY_TAKEN';
export const ORDER_ALREADY_TAKEN_MESSAGE = '工单已被抢走';

export const ORDER_NOT_FOUND_CODE = 'ORDER_NOT_FOUND';
export const ORDER_NOT_FOUND_MESSAGE = '工单不存在';

export function canGrabOrder(status: string): boolean {
  return status === GRAB_FROM_STATUS;
}
