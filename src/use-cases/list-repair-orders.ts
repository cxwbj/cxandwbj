import type { DataSource } from 'typeorm';
import { RepairOrder } from '../entities/RepairOrder';
import { isOverdue } from '../domain/timeout-policy';

export type RepairOrderListItem = RepairOrder & { overdue: boolean };

export async function listRepairOrdersBySubmitter(
  ds: DataSource,
  submitterId: string,
  now: Date = new Date(),
): Promise<RepairOrderListItem[]> {
  const orders = await ds.getRepository(RepairOrder).find({
    where: { submitterId },
    order: { id: 'ASC' },
  });
  return orders.map((order) => ({ ...order, overdue: isOverdue(order, now) }));
}
