import { AppConfigModule } from '@helpplay/config';
import { LoggerModule } from '@helpplay/logger';
import { Module } from '@nestjs/common';

import { HealthController } from './health/health.controller';

@Module({
  imports: [AppConfigModule, LoggerModule.forRoot('user-service')],
  controllers: [HealthController],
})
export class AppModule {}
