import { IsEnum } from 'class-validator';
import { ReservationStatus } from '../reservation.entity';

export class UpdateStatusDto {
  @IsEnum(ReservationStatus)
  estado: ReservationStatus;
}
