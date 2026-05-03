import { AppConfigModule } from '@helpplay/config';
import { LoggerModule } from '@helpplay/logger';
import { Module } from '@nestjs/common';
import { APP_GUARD } from '@nestjs/core';
import { ThrottlerGuard, ThrottlerModule } from '@nestjs/throttler';

import { AdminModule } from './admin/admin.module';
import { AdminWebController } from './admin-web.controller';
import { DocsController } from './docs/docs.controller';
import { HealthController } from './health/health.controller';
import { ProxyModule } from './proxy/proxy.module';

@Module({
  imports: [
    AppConfigModule,
    LoggerModule.forRoot('gateway'),
    ThrottlerModule.forRoot([{ ttl: 60_000, limit: 300 }]),
    AdminModule,
    ProxyModule,
  ],
  controllers: [AdminWebController, HealthController, DocsController],
  providers: [{ provide: APP_GUARD, useClass: ThrottlerGuard }],
})
export class AppModule {}
