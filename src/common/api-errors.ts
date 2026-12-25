import { applyDecorators } from '@nestjs/common';
import { ApiResponse } from '@nestjs/swagger';

class ErrorDto {
  /** @example 404 */
  statusCode: number;
  /** @example "Ressource introuvable" */
  message: string;
  /** @example "/classes/123" */
  path: string;
}

const DESCRIPTIONS: Record<number, string> = {
  400: 'Données invalides',
  401: 'Token absent ou invalide',
  403: 'Rôle insuffisant ou ressource d’autrui',
  404: 'Ressource introuvable',
  409: 'Conflit avec l’état actuel',
};

// @ApiErrors(400, 404) évite de répéter un @ApiResponse par code
export const ApiErrors = (...codes: number[]) =>
  applyDecorators(
    ...codes.map((status) =>
      ApiResponse({
        status,
        description: DESCRIPTIONS[status],
        type: ErrorDto,
      }),
    ),
  );
