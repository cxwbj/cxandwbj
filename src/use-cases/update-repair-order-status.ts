import type { DataSource } from 'typeorm';
import { RepairOrder } from '../entities/RepairOrder';
import {
  updateRepairOrderStatusInputSchema,
  type UpdateRepairOrderStatusInput,
} from '../domain/repair-order';
import {
  INVALID_STATUS_TRANSITION_CODE,
  INVALID_STATUS_TRANSITION_MESSAGE,
  NOT_ASSIGNEE_CODE,
  NOT_ASSIGNEE_MESSAGE,
  ORDER_NOT_FOUND_CODE,
  ORDER_NOT_FOUND_MESSAGE,
  canTransitionStatus,
  isAssignee,
} from '../domain/update-policy';

export type UpdateRepairOrderStatusResult =
  | { ok: true }
  | {
      ok: false;
      code: 'INVALID_INPUT' | 'ORDER_NOT_FOUND' | 'NOT_ASSIGNEE' | 'INVALID_STATUS_TRANSITION';
      message: string;
    };

export async function updateRepairOrderStatus(
  ds: DataSource,
  input: UpdateRepairOrderStatusInput,
): Promise<UpdateRepairOrderStatusResult> {
  const parsed = updateRepairOrderStatusInputSchema.safeParse(input);
  if (!parsed.success) {
    const detail = parsed.error.issues.map((i) => `${i.path.join('.')}: ${i.message}`).join('；');
    return { ok: false, code: 'INVALID_INPUT', message: `输入不合法（${detail}）` };
  }
  const { workerId, orderId, nextStatus } = parsed.data;
  const repo = ds.getRepository(RepairOrder);
  const existing = await repo.findOneBy({ id: orderId });
  if (!existing) {
    return { ok: false, code: ORDER_NOT_FOUND_CODE, message: ORDER_NOT_FOUND_MESSAGE };
  }
  if (!isAssignee(existing, workerId)) {
    return { ok: false, code: NOT_ASSIGNEE_CODE, message: NOT_ASSIGNEE_MESSAGE };
  }
  if (!canTransitionStatus(existing.status, nextStatus)) {
    return {
      ok: false,
      code: INVALID_STATUS_TRANSITION_CODE,
      message: INVALID_STATUS_TRANSITION_MESSAGE,
    };
  }
  await repo.update(existing.id, { status: nextStatus });
  return { ok: true };
}
