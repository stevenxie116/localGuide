import { AppJwtService, AuthModule, JWT_OPTIONS } from '@helpplay/auth';
import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';

import { User, UserSchema } from './user.entity';
import { UsersController } from './users.controller';
import { UsersRepository } from './users.repository';
import { UsersService } from './users.service';
import { WechatClient } from './wechat.client';

function requireEnv(name: string, forbiddenValues: string[] = []): string {
  const value = process.env[name];
  if (!value || value.trim().length === 0) {
    throw new Error(`[user-service] 环境变量 ${name} 未设置`);
  }
  if (forbiddenValues.includes(value)) {
    throw new Error(`[user-service] 环境变量 ${name} 使用了默认占位值，请修改为实际值`);
  }
  return value;
}

@Module({
  imports: [
    MongooseModule.forFeature([{ name: User.name, schema: UserSchema }]),
    AuthModule.forDownstream({
      internalToken: requireEnv('INTERNAL_TOKEN', ['change-me-internal-32-bytes-random']),
    }),
  ],
  controllers: [UsersController],
  providers: [
    UsersService,
    UsersRepository,
    WechatClient,
    {
      provide: JWT_OPTIONS,
      useFactory: () => ({
        secret: requireEnv('JWT_SECRET', ['replace-me-with-32-bytes-random-string']),
        accessTtl: process.env.JWT_ACCESS_TTL ?? '2h',
        refreshTtl: process.env.JWT_REFRESH_TTL ?? '7d',
      }),
    },
    AppJwtService,
  ],
})
export class UsersModule {}
