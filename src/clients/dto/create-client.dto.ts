import { IsEmail, IsInt, IsOptional, IsString, Min } from 'class-validator';

export class CreateClientDto {
  @IsString()
  nombre: string;

  @IsEmail()
  email: string;

  @IsString()
  telefono: string;

  @IsOptional()
  @IsInt()
  @Min(0)
  puntos?: number;
}

