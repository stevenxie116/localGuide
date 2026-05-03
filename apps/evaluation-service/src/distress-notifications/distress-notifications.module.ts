import { AuthModule } from '@helpplay/auth';
import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';

import { DistressNotification, DistressNotificationSchema } from './distress-notification.entity';
import { DistressNotificationsController } from './distress-notifications.controller';
import { DistressNotificationsRepository } from './distress-notifications.repository';
import { DistressNotificationsService } from './distress-notifications.service';

function requireEnv(name: string, forbiddenValues: string[] = []): string {
  const value = process.env[name];
  if (!value || value.trim().length === 0) {
    throw new Error(`[evaluation-service] 环境变量 ${name} 未设置`);
  }
  if (forbiddenValues.includes(value)) {
    throw new Error(`[evaluation-service] 环境变量 ${name} 使用了默认占位值，请修改为实际值`);
  }
  return value;
}

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: DistressNotification.name, schema: DistressNotificationSchema },
    ]),
    AuthModule.forDownstream({
      internalToken: requireEnv('INTERNAL_TOKEN', ['change-me-internal-32-bytes-random']),
    }),
  ],
  controllers: [DistressNotificationsController],
  providers: [DistressNotificationsRepository, DistressNotificationsService],
})
export class DistressNotificationsModule {}
