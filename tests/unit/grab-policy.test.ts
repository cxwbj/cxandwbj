import { describe, expect, it } from 'vitest';
import {
  GRAB_FROM_STATUS,
  GRAB_TO_STATUS,
  ORDER_ALREADY_TAKEN_CODE,
  ORDER_ALREADY_TAKEN_MESSAGE,
  canGrabOrder,
} from '../../src/domain/grab-policy';

describe('抢单判定 canGrabOrder', () => {
  it('待受理（pending）工单可抢', () => {
    expect(canGrabOrder('pending')).toBe(true);
  });

  it.each(['assigned', 'processing', 'completed'])('非待受理状态 %s 不可抢', (status) => {
    expect(canGrabOrder(status)).toBe(false);
  });

  it('错误码、提示语与状态常量与闸门 A1 一致', () => {
    expect(ORDER_ALREADY_TAKEN_CODE).toBe('ORDER_ALREADY_TAKEN');
    expect(ORDER_ALREADY_TAKEN_MESSAGE).toBe('工单已被抢走');
    expect(GRAB_FROM_STATUS).toBe('pending');
    expect(GRAB_TO_STATUS).toBe('assigned');
  });
});
