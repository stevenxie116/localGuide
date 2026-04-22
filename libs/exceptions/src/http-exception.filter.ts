import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  HttpException,
  HttpStatus,
  Logger,
} from '@nestjs/common';

import { BusinessException } from './business-exception';

interface ErrorBody {
  code: number;
  errorCode: string;
  message: string;
  requestId: string;
  timestamp: number;
  details?: Record<string, unknown>;
}

@Catch()
export class AllExceptionsFilter implements ExceptionFilter {
  private readonly logger = new Logger(AllExceptionsFilter.name);

  catch(exception: unknown, host: ArgumentsHost): void {
    const http = host.switchToHttp();
    const req = http.getRequest<{ headers?: Record<string, string> }>();
    const res = http.getResponse<{ status: (code: number) => { send: (body: unknown) => void } }>();
    const requestId = req?.headers?.['x-request-id'] ?? 'unknown';
    const body = this.toErrorBody(exception, requestId);
    this.logger.error(
      `[${requestId}] ${body.errorCode} ${body.message}`,
      (exception as Error)?.stack,
    );
    res.status(body.code).send(body);
  }

  private toErrorBody(exception: unknown, requestId: string): ErrorBody {
    if (exception instanceof BusinessException) {
      const status = exception.getStatus();
      const response = exception.getResponse() as Record<string, unknown>;
      return {
        code: status,
        errorCode: String(response.errorCode ?? 'COMMON.INTERNAL_ERROR'),
        message: String(response.message ?? '服务器内部错误'),
        requestId,
        timestamp: Date.now(),
        details: (response.details as Record<string, unknown>) ?? undefined,
      };
    }
    if (exception instanceof HttpException) {
      const status = exception.getStatus();
      const response = exception.getResponse();
      const message =
        typeof response === 'string' ? response : (response as { message: unknown }).message;
      return {
        code: status,
        errorCode: `COMMON.HTTP_${status}`,
        message: Array.isArray(message) ? message.join('; ') : String(message),
        requestId,
        timestamp: Date.now(),
      };
    }
    return {
      code: HttpStatus.INTERNAL_SERVER_ERROR,
      errorCode: 'COMMON.INTERNAL_ERROR',
      message: '服务器内部错误',
      requestId,
      timestamp: Date.now(),
    };
  }
}
