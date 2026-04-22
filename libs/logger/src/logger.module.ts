import { DynamicModule, Global, MiddlewareConsumer, Module, NestModule } from '@nestjs/common';

import { AppLoggerService } from './logger.service';
import { TraceIdMiddleware } from './trace-id.middleware';

@Global()
@Module({})
export class LoggerModule implements NestModule {
  static forRoot(serviceName: string): DynamicModule {
    return {
      module: LoggerModule,
      providers: [
        { provide: AppLoggerService, useFactory: () => new AppLoggerService(serviceName) },
      ],
      exports: [AppLoggerService],
    };
  }

  configure(consumer: MiddlewareConsumer): void {
    consumer.apply(TraceIdMiddleware).forRoutes('*');
  }
}
