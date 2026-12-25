import { PartialType } from '@nestjs/swagger';
import { IsNotEmpty, IsOptional, IsString } from 'class-validator';
import { Trim } from '../../common/trim.js';

export class CreateClassDto {
  /** @example "NestJS - Groupe A" */
  @Trim()
  @IsString()
  @IsNotEmpty()
  name: string;

  /** @example "Promotion 2026" */
  @IsOptional()
  @IsString()
  description?: string;
}

// Mêmes champs et mêmes règles, mais tous optionnels
export class UpdateClassDto extends PartialType(CreateClassDto) {}
