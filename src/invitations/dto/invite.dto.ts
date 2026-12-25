import { IsEmail } from 'class-validator';
import { Trim } from '../../common/trim.js';

export class InviteDto {
  /** @example "apprenant2@quizcore.dev" */
  @Trim()
  @IsEmail()
  email: string;
}
