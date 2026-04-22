import { BaseRepository } from '@helpplay/mongo';
import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';

import { User } from './user.entity';

@Injectable()
export class UsersRepository extends BaseRepository<User> {
  constructor(@InjectModel(User.name) model: Model<User>) {
    super(model);
  }

  async findByOpenId(openId: string): Promise<User | null> {
    return this.findOne({ openId });
  }

  async findByPhoneHash(phoneHash: string): Promise<User | null> {
    return this.findOne({ phoneHash });
  }
}
