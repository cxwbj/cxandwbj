import { DataSource } from 'typeorm';
import { RepairOrder } from '../entities/RepairOrder';

export function createDataSource(database = ':memory:'): DataSource {
  return new DataSource({
    type: 'better-sqlite3',
    database,
    entities: [RepairOrder],
    synchronize: true,
    dropSchema: false,
  });
}
