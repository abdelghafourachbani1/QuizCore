import { plainToInstance } from 'class-transformer';
import {
  IsIn,
  IsInt,
  IsNotEmpty,
  IsString,
  validateSync,
} from 'class-validator';

class Env {
  @IsInt()
  PORT: number = 3000;

  @IsString()
  @IsNotEmpty()
  MONGO_URI: string;

  @IsString()
  @IsNotEmpty()
  JWT_SECRET: string;

  @IsString()
  @IsNotEmpty()
  JWT_EXPIRES_IN: string = '1d';

  @IsIn(['mock'])
  AI_PROVIDER: string = 'mock';
}

// Si une variable manque, l'application refuse de démarrer
export function validateEnv(raw: Record<string, unknown>) {
  const env = plainToInstance(Env, raw, { enableImplicitConversion: true });
  const errors = validateSync(env);
  if (errors.length) throw new Error(errors.toString());
  return env;
}
