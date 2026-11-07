import {
  CallHandler,
  ExecutionContext,
  Injectable,
  NestInterceptor,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import type { Response } from 'express';
import { map, type Observable } from 'rxjs';
import { API_MESSAGE_METADATA } from './api-message.decorator';
import type { ApiResponse } from './api-response';

@Injectable()
export class ApiResponseInterceptor<T>
  implements NestInterceptor<T, ApiResponse<T>>
{
  constructor(private readonly reflector: Reflector) {}

  intercept(
    context: ExecutionContext,
    next: CallHandler<T>,
  ): Observable<ApiResponse<T>> {
    const response = context.switchToHttp().getResponse<Response>();
    const message =
      this.reflector.getAllAndOverride<string>(API_MESSAGE_METADATA, [
        context.getHandler(),
        context.getClass(),
      ]) ?? 'Request completed successfully.';

    return next.handle().pipe(
      map((data) => ({
        status: response.statusCode,
        message,
        data,
      })),
    );
  }
}
