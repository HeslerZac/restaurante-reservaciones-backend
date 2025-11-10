import { Column, Entity, ManyToOne, PrimaryGeneratedColumn, Index } from 'typeorm';
import { Client } from '../clients/client.entity';
import { Table } from '../tables/table.entity';

export enum ReservationStatus {
  PENDING = 'PENDING',
  CONFIRMED = 'CONFIRMED',
  CANCELLED = 'CANCELLED',
  FINALIZED = 'FINALIZED',
}

@Entity('reservations')
export class Reservation {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Index()
  @Column({ type: 'timestamptz' })
  fechaHoraInicio: Date;

  @Column({ type: 'int' })
  duracionMinutos: number;

  @Column({ type: 'int' })
  numeroPersonas: number;

  @Column({
    type: 'enum',
    enum: ReservationStatus,
    default: ReservationStatus.PENDING,
  })
  estado: ReservationStatus;

  @ManyToOne(() => Client, (client) => client.reservas, { eager: true, onDelete: 'CASCADE' })
  client: Client;

  @ManyToOne(() => Table, (table) => table.reservas, { eager: true, onDelete: 'SET NULL', nullable: true })
  table: Table | null;
}
