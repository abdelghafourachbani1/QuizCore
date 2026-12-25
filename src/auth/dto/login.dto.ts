import { IsEmail, IsString } from 'class-validator';
import { Trim } from '../../common/trim.js';

export class LoginDto {
  /** @example "formateur@quizcore.dev" */
  @Trim()
  @IsEmail()
  email: string;

  /** @example "Password123" */
  @IsString()
  password: string;
}
