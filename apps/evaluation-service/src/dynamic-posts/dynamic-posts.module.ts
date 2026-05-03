import { AuthModule } from '@helpplay/auth';
import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';

import { DynamicPost, DynamicPostSchema } from './dynamic-post.entity';
import { DynamicPostsController } from './dynamic-posts.controller';
import { DynamicPostsRepository } from './dynamic-posts.repository';
import { DynamicPostsService } from './dynamic-posts.service';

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
    MongooseModule.forFeature([{ name: DynamicPost.name, schema: DynamicPostSchema }]),
    AuthModule.forDownstream({
      internalToken: requireEnv('INTERNAL_TOKEN', ['change-me-internal-32-bytes-random']),
    }),
  ],
  controllers: [DynamicPostsController],
  providers: [DynamicPostsRepository, DynamicPostsService],
})
export class DynamicPostsModule {}
