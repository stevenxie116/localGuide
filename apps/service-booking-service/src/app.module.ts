import { AppConfigModule } from '@helpplay/config';
import { LoggerModule } from '@helpplay/logger';
import { AppMongoModule } from '@helpplay/mongo';
import { Module } from '@nestjs/common';

import { HealthController } from './health/health.controller';

@Module({
  imports: [
    AppConfigModule,
    LoggerModule.forRoot('service-booking-service'),
    AppMongoModule.forService(process.env['MONGO_DB_SERVICE_BOOKING'] ?? 'hp_service_booking'),
  ],
  controllers: [HealthController],
})
export class AppModule {}
