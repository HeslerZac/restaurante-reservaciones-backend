import { IsString, IsInt, IsDateString, IsNotEmpty, IsEmail, IsOptional } from 'class-validator';

export class PublicCreateReservationDto {
  @IsNotEmpty()
  @IsString()
  nombre: string;

  @IsNotEmpty()
  @IsEmail()
  email: string;

  @IsOptional()
  @IsString()
  telefono?: string;

  @IsDateString()
  fechaHoraInicio: string;

  @IsInt()
  duracionMinutos: number;

  @IsInt()
  numeroPersonas: number;

  @IsString()
  @IsNotEmpty()
  tableId: string;
}
