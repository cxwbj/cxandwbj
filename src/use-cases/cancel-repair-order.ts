import type { DataSource } from 'typeorm';
import { RepairOrder } from '../entities/RepairOrder';
import {
  cancelRepairOrderInputSchema,
  type CancelRepairOrderInput,
} from '../domain/repair-order';
import {
  CANCEL_NOT_ALLOWED_CODE,
  CANCEL_NOT_ALLOWED_MESSAGE,
  canCancelOrder,
} from '../domain/cancel-policy';

export type CancelRepairOrderResult =
  | { ok: true }
  | { ok: false; code: 'INVALID_INPUT' | 'CANCEL_NOT_ALLOWED'; message: string };

export async function cancelRepairOrder(
  ds: DataSource,
  input: CancelRepairOrderInput,
): Promise<CancelRepairOrderResult> {
  const parsed = cancelRepairOrderInputSchema.safeParse(input);
  if (!parsed.success) {
    const detail = parsed.error.issues.map((i) => `${i.path.join('.')}: ${i.message}`).join('；');
    return { ok: false, code: 'INVALID_INPUT', message: `输入不合法（${detail}）` };
  }
  const { studentId, orderId } = parsed.data;
  const repo = ds.getRepository(RepairOrder);
  const order = await repo.findOneBy({ id: orderId });
  if (!order || !canCancelOrder(order, studentId)) {
    return { ok: false, code: CANCEL_NOT_ALLOWED_CODE, message: CANCEL_NOT_ALLOWED_MESSAGE };
  }
  await repo.delete(order.id);
  return { ok: true };
}
