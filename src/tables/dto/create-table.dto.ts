import { IsInt, IsString, Min } from 'class-validator';

export class CreateTableDto {
  @IsInt()
  @Min(1)
  numero: number;

  @IsInt()
  @Min(1)
  capacidad: number;

  @IsString()
  ubicacion: string;
}

