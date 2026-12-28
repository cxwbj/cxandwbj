import { createDataSource } from './infra/data-source';

async function main(): Promise<void> {
  const ds = createDataSource();
  await ds.initialize();
  await ds.destroy();
}

void main();
