import { Type } from 'class-transformer';
import {
  ArrayUnique,
  IsArray,
  IsMongoId,
  IsNotEmpty,
  IsOptional,
  IsString,
  ValidateNested,
} from 'class-validator';
import { Trim } from '../../common/trim.js';

export class AnswerDto {
  /** @example "665f1c2e8b3e4a0012345678" */
  @IsMongoId()
  questionId: string;

  /**
   * Pour un QCM : ids des propositions cochées
   * @example ["665f1c2e8b3e4a0012345679"]
   */
  @IsOptional()
  @IsArray()
  @ArrayUnique()
  @IsMongoId({ each: true })
  selectedOptionIds?: string[];

  /** Pour une question Explain : réponse libre */
  @IsOptional()
  @Trim()
  @IsString()
  @IsNotEmpty()
  text?: string;
}

export class SubmitAttemptDto {
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => AnswerDto)
  answers: AnswerDto[];
}
