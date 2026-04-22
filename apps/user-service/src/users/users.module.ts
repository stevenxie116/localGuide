import { AppJwtService, AuthModule, JWT_OPTIONS } from '@helpplay/auth';
import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';

import { User, UserSchema } from './user.entity';
import { UsersController } from './users.controller';
import { UsersRepository } from './users.repository';
import { UsersService } from './users.service';
import { WechatClient } from './wechat.client';

@Module({
  imports: [
    MongooseModule.forFeature([{ name: User.name, schema: UserSchema }]),
    AuthModule.forDownstream({
      internalToken: process.env.INTERNAL_TOKEN ?? 'change-me-internal-32-bytes-random',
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
        secret: process.env.JWT_SECRET ?? '',
        accessTtl: process.env.JWT_ACCESS_TTL ?? '2h',
        refreshTtl: process.env.JWT_REFRESH_TTL ?? '7d',
      }),
    },
    AppJwtService,
  ],
})
export class UsersModule {}
