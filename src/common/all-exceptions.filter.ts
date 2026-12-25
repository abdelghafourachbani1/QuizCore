import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  HttpException,
  Logger,
} from '@nestjs/common';
import type { Request, Response } from 'express';

// Toutes les erreurs de l'API sortent avec le même format JSON
@Catch()
export class AllExceptionsFilter implements ExceptionFilter {
  private logger = new Logger('Exceptions');

  catch(exception: unknown, host: ArgumentsHost) {
    const http = host.switchToHttp();
    const { statusCode, message } = this.read(exception);

    http
      .getResponse<Response>()
      .status(statusCode)
      .json({ statusCode, message, path: http.getRequest<Request>().url });
  }

  private read(exception: unknown): {
    statusCode: number;
    message: string | string[];
  } {
    if (exception instanceof HttpException) {
      const body = exception.getResponse();
      const message =
        typeof body === 'object' && 'message' in body
          ? (body.message as string | string[]) // liste d'erreurs du ValidationPipe
          : exception.message;
      return { statusCode: exception.getStatus(), message };
    }

    const error = exception as {
      code?: number;
      name?: string;
      message?: string;
    };
    // 11000 = doublon refusé par un index unique MongoDB
    if (error?.code === 11000) {
      return { statusCode: 409, message: 'Cette ressource existe déjà' };
    }
    // Le document a été modifié par une autre requête entre-temps
    if (error?.name === 'VersionError') {
      return { statusCode: 409, message: 'Ressource modifiée entre-temps' };
    }
    // Validation du schéma Mongoose
    if (error?.name === 'ValidationError') {
      return { statusCode: 400, message: error.message ?? 'Données invalides' };
    }

    this.logger.error(exception);
    return { statusCode: 500, message: 'Erreur interne du serveur' };
  }
}
