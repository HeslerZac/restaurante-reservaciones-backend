import { Type } from 'class-transformer';
import { IsDateString, IsInt, Min } from 'class-validator';

export class AvailabilityDto {
  @IsDateString()
  fechaHoraInicio: string;

  @Type(() => Number)
  @IsInt()
  @Min(15)
  duracionMinutos: number;

  @Type(() => Number)
  @IsInt()
  @Min(1)
  numeroPersonas: number;
}

