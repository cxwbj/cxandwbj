export const UPDATE_TRANSITIONS: ReadonlyArray<{ from: string; to: string }> = [
  { from: 'assigned', to: 'processing' },
  { from: 'processing', to: 'completed' },
];

export const NOT_ASSIGNEE_CODE = 'NOT_ASSIGNEE';
export const NOT_ASSIGNEE_MESSAGE = '只能更新自己接的工单';

export const INVALID_STATUS_TRANSITION_CODE = 'INVALID_STATUS_TRANSITION';
export const INVALID_STATUS_TRANSITION_MESSAGE = '当前状态不允许该操作';

export const ORDER_NOT_FOUND_CODE = 'ORDER_NOT_FOUND';
export const ORDER_NOT_FOUND_MESSAGE = '工单不存在';

export function isAssignee(order: { assigneeId: string | null }, workerId: string): boolean {
  return order.assigneeId === workerId;
}

export function canTransitionStatus(from: string, to: string): boolean {
  return UPDATE_TRANSITIONS.some((t) => t.from === from && t.to === to);
}
