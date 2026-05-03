import { AuthModule } from '@helpplay/auth';
import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';

import { ServiceCategoriesController } from './service-categories.controller';
import { ServiceCategoriesRepository } from './service-categories.repository';
import { ServiceCategoriesService } from './service-categories.service';
import { ServiceCategory, ServiceCategorySchema } from './service-category.entity';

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
    MongooseModule.forFeature([{ name: ServiceCategory.name, schema: ServiceCategorySchema }]),
    AuthModule.forDownstream({
      internalToken: requireEnv('INTERNAL_TOKEN', ['change-me-internal-32-bytes-random']),
    }),
  ],
  controllers: [ServiceCategoriesController],
  providers: [ServiceCategoriesRepository, ServiceCategoriesService],
})
export class ServiceCategoriesModule {}
