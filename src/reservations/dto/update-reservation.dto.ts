import { IsDateString, IsInt, IsOptional, Min } from 'class-validator';

export class UpdateReservationDto {
  @IsOptional()
  @IsDateString()
  fechaHoraInicio?: string;

  @IsOptional()
  @IsInt()
  @Min(15)
  duracionMinutos?: number;

  @IsOptional()
  @IsInt()
  @Min(1)
  numeroPersonas?: number;

  @IsOptional()
  tableId?: string;
}

