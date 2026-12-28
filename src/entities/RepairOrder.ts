import { Entity, PrimaryGeneratedColumn, Column } from 'typeorm';

@Entity('repair_orders')
export class RepairOrder {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column('varchar', { length: 32 })
  building!: string;

  @Column('varchar', { length: 32 })
  room!: string;

  @Column('varchar', { length: 500 })
  description!: string;

  @Column('varchar', { length: 20 })
  status!: string;

  @Column('varchar', { length: 64 })
  submitterId!: string;

  @Column('varchar', { length: 32 })
  submitTime!: string;

  @Column('varchar', { length: 64, nullable: true })
  assigneeId!: string | null;
}
