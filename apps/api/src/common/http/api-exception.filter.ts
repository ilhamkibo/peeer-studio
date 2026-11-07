import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  HttpException,
  HttpStatus,
  Logger,
} from '@nestjs/common';
import type { Response } from 'express';
import type { ApiResponse } from './api-response';

@Catch()
export class ApiExceptionFilter implements ExceptionFilter {
  private readonly logger = new Logger(ApiExceptionFilter.name);

  catch(exception: unknown, host: ArgumentsHost) {
    const response = host.switchToHttp().getResponse<Response>();
    const status =
      exception instanceof HttpException
        ? exception.getStatus()
        : HttpStatus.INTERNAL_SERVER_ERROR;

    if (!(exception instanceof HttpException)) {
      this.logger.error(
        'Unhandled request error.',
        exception instanceof Error ? exception.stack : String(exception),
      );
    }

    const body: ApiResponse<null> = {
      status,
      message: this.getMessage(exception),
      data: null,
    };
    response.status(status).json(body);
  }

  private getMessage(exception: unknown) {
    if (!(exception instanceof HttpException)) {
      return 'An unexpected error occurred.';
    }

    const body = exception.getResponse();
    if (typeof body === 'string') return body;
    if (!body || typeof body !== 'object' || !('message' in body)) {
      return exception.message;
    }

    const message = body.message;
    return Array.isArray(message) ? message.join(' ') : String(message);
  }
}
