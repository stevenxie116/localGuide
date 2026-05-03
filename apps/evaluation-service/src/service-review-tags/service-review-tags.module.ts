import { AuthModule } from '@helpplay/auth';
import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';

import { ServiceReviewTag, ServiceReviewTagSchema } from './service-review-tag.entity';
import { ServiceReviewTagsController } from './service-review-tags.controller';
import { ServiceReviewTagsRepository } from './service-review-tags.repository';
import { ServiceReviewTagsService } from './service-review-tags.service';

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
    MongooseModule.forFeature([{ name: ServiceReviewTag.name, schema: ServiceReviewTagSchema }]),
    AuthModule.forDownstream({
      internalToken: requireEnv('INTERNAL_TOKEN', ['change-me-internal-32-bytes-random']),
    }),
  ],
  controllers: [ServiceReviewTagsController],
  providers: [ServiceReviewTagsRepository, ServiceReviewTagsService],
})
export class ServiceReviewTagsModule {}
