import { Type } from 'class-transformer';
import {
  ArrayMinSize,
  IsArray,
  IsBoolean,
  IsEnum,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsPositive,
  IsString,
  ValidateIf,
  ValidateNested,
} from 'class-validator';
import { ChoiceMode, QuestionType } from '../../common/enums.js';
import { Trim } from '../../common/trim.js';

export class OptionDto {
  /** @example "Un Guard" */
  @Trim()
  @IsString()
  @IsNotEmpty()
  text: string;

  /** @example true */
  @IsBoolean()
  isCorrect: boolean;
}

const isQcm = (question: QuestionDto) => question.type === QuestionType.QCM;

export class QuestionDto {
  /** @example "Que faut-il utiliser pour protéger une route ?" */
  @Trim()
  @IsString()
  @IsNotEmpty()
  statement: string;

  /** @example 2 */
  @IsNumber({ maxDecimalPlaces: 2 })
  @IsPositive()
  points: number;

  /** @example "QCM" */
  @IsEnum(QuestionType)
  type: QuestionType;

  /**
   * Obligatoire pour un QCM
   * @example "SINGLE"
   */
  @ValidateIf(isQcm)
  @IsEnum(ChoiceMode)
  choiceMode?: ChoiceMode;

  /**
   * Obligatoire pour un QCM
   * @example [{ "text": "Un Guard", "isCorrect": true }, { "text": "Un Pipe", "isCorrect": false }]
   */
  @ValidateIf(isQcm)
  @IsArray()
  @ArrayMinSize(2)
  @ValidateNested({ each: true }) // valide chaque élément du tableau
  @Type(() => OptionDto) // et le transforme en OptionDto
  options?: OptionDto[];

  /** Facultatif, pour une question Explain */
  @IsOptional()
  @IsString()
  gradingGuidelines?: string;
}
