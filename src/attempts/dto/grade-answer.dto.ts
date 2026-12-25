import { IsNumber, IsOptional, IsString, Min } from 'class-validator';

export class GradeAnswerDto {
  /** @example 4 */
  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(0)
  points: number;

  /** @example "Bonne explication, il manque un exemple." */
  @IsOptional()
  @IsString()
  comment?: string;
}
