import {
  IsEmail,
  IsEnum,
  IsNotEmpty,
  IsString,
  MinLength,
} from 'class-validator';
import { Role } from '../../common/enums.js';
import { Trim } from '../../common/trim.js';

export class RegisterDto {
  /** @example "Sara Formatrice" */
  @Trim()
  @IsString()
  @IsNotEmpty()
  name: string;

  /** @example "sara@example.com" */
  @Trim()
  @IsEmail()
  email: string;

  /** @example "Password123" */
  @IsString()
  @MinLength(8)
  password: string;

  /** @example "FORMATEUR" */
  @IsEnum(Role)
  role: Role;
}
