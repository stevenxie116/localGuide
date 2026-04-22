import { Injectable, LoggerService as NestLoggerService } from '@nestjs/common';
import * as winston from 'winston';

import { getRequestContext } from './request-context';

@Injectable()
export class AppLoggerService implements NestLoggerService {
  private readonly logger: winston.Logger;

  constructor(serviceName: string) {
    this.logger = winston.createLogger({
      level: process.env.LOG_LEVEL ?? 'info',
      format: winston.format.combine(
        winston.format.timestamp(),
        winston.format.errors({ stack: true }),
        winston.format.json(),
      ),
      defaultMeta: { service: serviceName },
      transports: [new winston.transports.Console()],
    });
  }

  private enrich(
    message: unknown,
    meta?: Record<string, unknown>,
  ): [string, Record<string, unknown>] {
    const ctx = getRequestContext();
    const enriched: Record<string, unknown> = { ...meta };
    if (ctx) {
      enriched.requestId = ctx.requestId;
      if (ctx.userId) enriched.userId = ctx.userId;
      if (ctx.userRole) enriched.userRole = ctx.userRole;
    }
    return [typeof message === 'string' ? message : JSON.stringify(message), enriched];
  }

  log(message: unknown, meta?: Record<string, unknown>): void {
    const [m, e] = this.enrich(message, meta);
    this.logger.info(m, e);
  }

  error(message: unknown, trace?: string, meta?: Record<string, unknown>): void {
    const isProd = process.env.NODE_ENV === 'production';
    const meta2 = isProd ? { ...meta } : { ...meta, trace };
    const [m, e] = this.enrich(message, meta2);
    if (isProd && trace) {
      this.logger.error(`${m}\n${trace}`, e);
    } else {
      this.logger.error(m, e);
    }
  }

  warn(message: unknown, meta?: Record<string, unknown>): void {
    const [m, e] = this.enrich(message, meta);
    this.logger.warn(m, e);
  }

  debug(message: unknown, meta?: Record<string, unknown>): void {
    const [m, e] = this.enrich(message, meta);
    this.logger.debug(m, e);
  }

  verbose(message: unknown, meta?: Record<string, unknown>): void {
    const [m, e] = this.enrich(message, meta);
    this.logger.verbose(m, e);
  }
}
