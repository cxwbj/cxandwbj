import { createDataSource } from './infra/data-source';
import {
  submitRepairOrder,
  type SubmitRepairOrderResult,
} from './use-cases/submit-repair-order';
import {
  cancelRepairOrder,
  type CancelRepairOrderResult,
} from './use-cases/cancel-repair-order';
import {
  grabRepairOrder,
  type GrabRepairOrderResult,
} from './use-cases/grab-repair-order';
import {
  updateRepairOrderStatus,
  type UpdateRepairOrderStatusResult,
} from './use-cases/update-repair-order-status';
import type {
  CancelRepairOrderInput,
  GrabRepairOrderInput,
  SubmitRepairOrderInput,
  UpdateRepairOrderStatusInput,
} from './domain/repair-order';
import type { RepairOrder } from './entities/RepairOrder';
import { listRepairOrdersBySubmitter } from './use-cases/list-repair-orders';

export async function createApp(database = ':memory:') {
  const ds = createDataSource(database);
  await ds.initialize();

  return {
    dataSource: ds,
    submitRepairOrder: (input: SubmitRepairOrderInput): Promise<SubmitRepairOrderResult> =>
      submitRepairOrder(ds, input),
    cancelRepairOrder: (input: CancelRepairOrderInput): Promise<CancelRepairOrderResult> =>
      cancelRepairOrder(ds, input),
    grabRepairOrder: (input: GrabRepairOrderInput): Promise<GrabRepairOrderResult> =>
      grabRepairOrder(ds, input),
    updateRepairOrderStatus: (
      input: UpdateRepairOrderStatusInput,
    ): Promise<UpdateRepairOrderStatusResult> => updateRepairOrderStatus(ds, input),
    listRepairOrdersBySubmitter: (submitterId: string): Promise<RepairOrder[]> =>
      listRepairOrdersBySubmitter(ds, submitterId),
    close: async (): Promise<void> => {
      await ds.destroy();
    },
  };
}

export type App = Awaited<ReturnType<typeof createApp>>;
