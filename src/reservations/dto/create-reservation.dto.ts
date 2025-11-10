import { IsDateString, IsEnum, IsInt, IsOptional, IsString, Min } from 'class-validator';
import { ReservationStatus } from '../reservation.entity';

export class CreateReservationDto {
  @IsDateString()
  fechaHoraInicio: string; // ISO string

  @IsInt()
  @Min(15)
  duracionMinutos: number;

  @IsInt()
  @Min(1)
  numeroPersonas: number;

  @IsOptional()
  @IsEnum(ReservationStatus)
  estado?: ReservationStatus;

  @IsString()
  clientId: string;

  @IsOptional()
  @IsString()
  tableId?: string;
}

