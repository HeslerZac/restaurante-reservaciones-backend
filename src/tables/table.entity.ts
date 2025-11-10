import { Column, Entity, OneToMany, PrimaryGeneratedColumn, Unique, DeleteDateColumn } from 'typeorm';
import { Reservation } from '../reservations/reservation.entity';

@Entity('tables')
@Unique(['numero'])
export class Table {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'int' })
  numero: number;

  @Column({ type: 'int' })
  capacidad: number;

  @Column({ type: 'varchar', length: 100 })
  ubicacion: string;

  @OneToMany(() => Reservation, (reservation) => reservation.table)
  reservas: Reservation[];

  @DeleteDateColumn({ type: 'timestamptz', nullable: true })
  deletedAt?: Date | null;
}
