import { createDataSource } from './infra/data-source';
import {
  submitRepairOrder,
  type SubmitRepairOrderResult,
} from './use-cases/submit-repair-order';
import type { SubmitRepairOrderInput } from './domain/repair-order';
import type { RepairOrder } from './entities/RepairOrder';
import { listRepairOrdersBySubmitter } from './use-cases/list-repair-orders';

export async function createApp(database = ':memory:') {
  const ds = createDataSource(database);
  await ds.initialize();

  return {
    submitRepairOrder: (input: SubmitRepairOrderInput): Promise<SubmitRepairOrderResult> =>
      submitRepairOrder(ds, input),
    listRepairOrdersBySubmitter: (submitterId: string): Promise<RepairOrder[]> =>
      listRepairOrdersBySubmitter(ds, submitterId),
    close: async (): Promise<void> => {
      await ds.destroy();
    },
  };
}

export type App = Awaited<ReturnType<typeof createApp>>;
