import { IsDateString, IsEnum, IsOptional } from 'class-validator';
import { ReservationStatus } from '../reservation.entity';

export class QueryReservationsDto {
  @IsOptional()
  @IsDateString()
  from?: string;

  @IsOptional()
  @IsDateString()
  to?: string;

  @IsOptional()
  @IsEnum(ReservationStatus)
  estado?: ReservationStatus;
}

