import { Column, Entity, OneToMany, PrimaryGeneratedColumn, Unique, DeleteDateColumn } from 'typeorm';
import { Reservation } from '../reservations/reservation.entity';

@Entity('clients')
@Unique(['email'])
export class Client {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'varchar', length: 120 })
  nombre: string;

  @Column({ type: 'varchar', length: 150 })
  email: string;

  @Column({ type: 'varchar', length: 30 })
  telefono: string;

  @Column({ type: 'int', default: 0 })
  puntos: number;

  @OneToMany(() => Reservation, (reservation) => reservation.client)
  reservas: Reservation[];

  @DeleteDateColumn({ type: 'timestamptz', nullable: true })
  deletedAt?: Date | null;
}
