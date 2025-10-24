import { IsString, IsNotEmpty, IsOptional } from 'class-validator';

export class UpdatePersonajeDto {
  @IsString()
  @IsNotEmpty()
  @IsOptional()
  name?: string;

  @IsString()
  @IsNotEmpty()
  @IsOptional()
  status?: string;

  @IsString()
  @IsOptional()
  species?: string;

  @IsString()
  @IsOptional()
  gender?: string;
}
