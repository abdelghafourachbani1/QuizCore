import { IsEnum, IsInt, IsNotEmpty, IsString, Max, Min } from 'class-validator';
import { AiQuizType } from '../../common/enums.js';
import { Trim } from '../../common/trim.js';

export class GenerateQuizDto {
  /** @example "les Guards NestJS" */
  @Trim()
  @IsString()
  @IsNotEmpty()
  theme: string;

  /** @example 4 */
  @IsInt()
  @Min(1)
  @Max(20)
  count: number;

  /** @example "MIXED" */
  @IsEnum(AiQuizType)
  type: AiQuizType;
}
