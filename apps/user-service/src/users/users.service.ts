import { BusinessException, ErrorCodes } from '@helpplay/exceptions';
import { Injectable } from '@nestjs/common';

import { User } from './user.entity';
import { UsersRepository } from './users.repository';
import { WechatClient } from './wechat.client';

@Injectable()
export class UsersService {
  constructor(
    private readonly users: UsersRepository,
    private readonly wechat: WechatClient,
  ) {}

  async loginByWechat(code: string): Promise<User> {
    let session;
    try {
      session = await this.wechat.code2session(code);
    } catch {
      throw new BusinessException(ErrorCodes.USER.AUTH.WECHAT_CODE_INVALID);
    }
    const existing = await this.users.findByOpenId(session.openId);
    if (existing) return existing;
    return this.users.create({ openId: session.openId, role: 'user', active: true });
  }

  async getProfile(userId: string): Promise<User> {
    const u = await this.users.findById(userId);
    if (!u) throw new BusinessException(ErrorCodes.USER.PROFILE.NOT_FOUND);
    return u;
  }
}
