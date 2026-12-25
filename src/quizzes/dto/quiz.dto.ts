import { PartialType } from '@nestjs/swagger';
import { IsNotEmpty, IsOptional, IsString } from 'class-validator';
import { Trim } from '../../common/trim.js';

export class CreateQuizDto {
  /** @example "Les bases de NestJS" */
  @Trim()
  @IsString()
  @IsNotEmpty()
  title: string;

  /** @example "Modules, guards et pipes" */
  @IsOptional()
  @IsString()
  description?: string;
}

export class UpdateQuizDto extends PartialType(CreateQuizDto) {}
