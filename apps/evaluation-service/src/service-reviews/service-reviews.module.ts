import { AuthModule } from '@helpplay/auth';
import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';

import { ServiceReview, ServiceReviewSchema } from './service-review.entity';
import { ServiceReviewsController } from './service-reviews.controller';
import { ServiceReviewsRepository } from './service-reviews.repository';
import { ServiceReviewsService } from './service-reviews.service';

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
    MongooseModule.forFeature([{ name: ServiceReview.name, schema: ServiceReviewSchema }]),
    AuthModule.forDownstream({
      internalToken: requireEnv('INTERNAL_TOKEN', ['change-me-internal-32-bytes-random']),
    }),
  ],
  controllers: [ServiceReviewsController],
  providers: [ServiceReviewsRepository, ServiceReviewsService],
})
export class ServiceReviewsModule {}
