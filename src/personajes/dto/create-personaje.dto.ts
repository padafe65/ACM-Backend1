import { IsString, IsOptional } from 'class-validator';

export class CreatePersonajeDto {
  @IsString()
  name: string;

  @IsString()
  status: string;

  @IsString()
  species: string;

  @IsOptional()
  @IsString()
  type?: string;

  @IsString()
  gender: string;
}
