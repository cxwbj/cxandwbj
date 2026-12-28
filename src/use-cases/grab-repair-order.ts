import type { DataSource } from 'typeorm';
import { RepairOrder } from '../entities/RepairOrder';
import {
  grabRepairOrderInputSchema,
  type GrabRepairOrderInput,
} from '../domain/repair-order';
import {
  GRAB_FROM_STATUS,
  GRAB_TO_STATUS,
  ORDER_ALREADY_TAKEN_CODE,
  ORDER_ALREADY_TAKEN_MESSAGE,
  ORDER_NOT_FOUND_CODE,
  ORDER_NOT_FOUND_MESSAGE,
  canGrabOrder,
} from '../domain/grab-policy';

export type GrabRepairOrderResult =
  | { ok: true }
  | {
      ok: false;
      code: 'INVALID_INPUT' | 'ORDER_NOT_FOUND' | 'ORDER_ALREADY_TAKEN';
      message: string;
    };

export async function grabRepairOrder(
  ds: DataSource,
  input: GrabRepairOrderInput,
): Promise<GrabRepairOrderResult> {
  const parsed = grabRepairOrderInputSchema.safeParse(input);
  if (!parsed.success) {
    const detail = parsed.error.issues.map((i) => `${i.path.join('.')}: ${i.message}`).join('；');
    return { ok: false, code: 'INVALID_INPUT', message: `输入不合法（${detail}）` };
  }
  const { workerId, orderId } = parsed.data;
  const repo = ds.getRepository(RepairOrder);
  const existing = await repo.findOneBy({ id: orderId });
  if (!existing) {
    return { ok: false, code: ORDER_NOT_FOUND_CODE, message: ORDER_NOT_FOUND_MESSAGE };
  }
  if (!canGrabOrder(existing.status)) {
    return { ok: false, code: ORDER_ALREADY_TAKEN_CODE, message: ORDER_ALREADY_TAKEN_MESSAGE };
  }
  const result = await repo
    .createQueryBuilder()
    .update(RepairOrder)
    .set({ status: GRAB_TO_STATUS, assigneeId: workerId })
    .where('id = :orderId', { orderId })
    .andWhere('status = :pending', { pending: GRAB_FROM_STATUS })
    .execute();
  if (result.affected === 1) {
    return { ok: true };
  }
  return { ok: false, code: ORDER_ALREADY_TAKEN_CODE, message: ORDER_ALREADY_TAKEN_MESSAGE };
}
