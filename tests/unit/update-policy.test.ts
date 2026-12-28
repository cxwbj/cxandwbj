import { describe, expect, it } from 'vitest';
import {
  INVALID_STATUS_TRANSITION_CODE,
  INVALID_STATUS_TRANSITION_MESSAGE,
  NOT_ASSIGNEE_CODE,
  NOT_ASSIGNEE_MESSAGE,
  ORDER_NOT_FOUND_CODE,
  ORDER_NOT_FOUND_MESSAGE,
  canTransitionStatus,
  isAssignee,
} from '../../src/domain/update-policy';

describe('更新工单状态的归属与流转判定', () => {
  it('接单维修工本人才能更新（assigneeId 与 workerId 相等）', () => {
    expect(isAssignee({ assigneeId: 'W1' }, 'W1')).toBe(true);
    expect(isAssignee({ assigneeId: 'W1' }, 'W2')).toBe(false);
    expect(isAssignee({ assigneeId: null }, 'W1')).toBe(false);
  });

  it('允许的两条流转：assigned→processing、processing→completed', () => {
    expect(canTransitionStatus('assigned', 'processing')).toBe(true);
    expect(canTransitionStatus('processing', 'completed')).toBe(true);
  });

  it.each([
    ['assigned', 'completed'],
    ['processing', 'assigned'],
    ['completed', 'processing'],
    ['assigned', 'assigned'],
    ['processing', 'processing'],
    ['completed', 'assigned'],
    ['pending', 'processing'],
  ])('非法流转 %s → %s 不允许', (from, to) => {
    expect(canTransitionStatus(from, to)).toBe(false);
  });

  it('错误码、提示语与闸门 A1 一致', () => {
    expect(NOT_ASSIGNEE_CODE).toBe('NOT_ASSIGNEE');
    expect(NOT_ASSIGNEE_MESSAGE).toBe('只能更新自己接的工单');
    expect(INVALID_STATUS_TRANSITION_CODE).toBe('INVALID_STATUS_TRANSITION');
    expect(INVALID_STATUS_TRANSITION_MESSAGE).toBe('当前状态不允许该操作');
    expect(ORDER_NOT_FOUND_CODE).toBe('ORDER_NOT_FOUND');
    expect(ORDER_NOT_FOUND_MESSAGE).toBe('工单不存在');
  });
});
