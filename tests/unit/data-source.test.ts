import { describe, expect, it } from 'vitest';
import { createDataSource } from '../../src/infra/data-source';

describe('data-source', () => {
  it('初始化后完成同步并可正常销毁', async () => {
    const ds = createDataSource(':memory:');
    await ds.initialize();
    expect(ds.isInitialized).toBe(true);
    await ds.destroy();
    expect(ds.isInitialized).toBe(false);
  });
});
