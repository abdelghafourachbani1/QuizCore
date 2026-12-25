import { INestApplication, ValidationPipe } from '@nestjs/common';
import { AllExceptionsFilter } from './common/all-exceptions.filter.js';

// Réglages globaux, partagés entre main.ts et les tests e2e
export function setupApp(app: INestApplication) {
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true, // champ inconnu => 400
      transform: true, // JSON brut => instance du DTO
    }),
  );
  app.useGlobalFilters(new AllExceptionsFilter());
}
