import { AppConfigModule } from '@helpplay/config';
import { LoggerModule } from '@helpplay/logger';
import { AppMongoModule } from '@helpplay/mongo';
import { Module } from '@nestjs/common';

import { HealthController } from './health/health.controller';
import { UsersModule } from './users/users.module';

@Module({
  imports: [
    AppConfigModule,
    LoggerModule.forRoot('user-service'),
    AppMongoModule.forService(process.env.MONGO_DB_USER ?? 'hp_user'),
    UsersModule,
  ],
  controllers: [HealthController],
})
export class AppModule {}
