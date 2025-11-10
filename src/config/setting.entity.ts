import { Column, Entity, PrimaryGeneratedColumn } from 'typeorm';

@Entity('settings')
export class Setting {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'varchar', length: 5, default: '07:00' })
  workingStart: string;

  @Column({ type: 'varchar', length: 5, default: '22:00' })
  workingEnd: string;

  @Column({ type: 'int', default: 90 })
  defaultDurationMinutes: number;
}

