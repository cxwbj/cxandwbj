import type { DataSource } from 'typeorm';
import { RepairOrder } from '../entities/RepairOrder';

export async function listRepairOrdersBySubmitter(ds: DataSource, submitterId: string): Promise<RepairOrder[]> {
  return ds.getRepository(RepairOrder).find({
    where: { submitterId },
    order: { id: 'ASC' },
  });
}
