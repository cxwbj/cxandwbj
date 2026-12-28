import { describe, expect, it } from 'vitest';
import {
  CANCEL_NOT_ALLOWED_CODE,
  CANCEL_NOT_ALLOWED_MESSAGE,
  canCancelOrder,
} from '../../src/domain/cancel-policy';

describe('撤销判定 canCancelOrder', () => {
  it('自己的待受理工单可撤销', () => {
    expect(canCancelOrder({ submitterId: 'A', status: 'pending' }, 'A')).toBe(true);
  });

  it('他人的待受理工单不可撤销', () => {
    expect(canCancelOrder({ submitterId: 'B', status: 'pending' }, 'A')).toBe(false);
  });

  it.each(['assigned', 'processing', 'completed'])('自己的非待受理状态 %s 不可撤销', (status) => {
    expect(canCancelOrder({ submitterId: 'A', status }, 'A')).toBe(false);
  });

  it('错误码与提示语与闸门 A1 一致', () => {
    expect(CANCEL_NOT_ALLOWED_CODE).toBe('CANCEL_NOT_ALLOWED');
    expect(CANCEL_NOT_ALLOWED_MESSAGE).toBe('只能撤销自己待受理的工单');
  });
});
