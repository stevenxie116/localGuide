import { BaseRepository } from '@helpplay/mongo';
import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { FilterQuery, Model, UpdateQuery } from 'mongoose';

import { UserTag } from './user-tag.entity';

export type UserTagAdminQuery = {
  tagName?: string;
};

function escapeRegex(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

@Injectable()
export class UserTagsRepository extends BaseRepository<UserTag> {
  constructor(@InjectModel(UserTag.name) model: Model<UserTag>) {
    super(model);
  }

  async findForAdmin(query: UserTagAdminQuery): Promise<UserTag[]> {
    const filter: FilterQuery<UserTag> = {};
    if (query.tagName?.trim()) {
      filter.tagName = new RegExp(escapeRegex(query.tagName.trim()), 'i');
    }
    const rows = await this.model.find(filter).sort({ tagScore: -1, tagId: -1 }).lean().exec();
    return rows as UserTag[];
  }

  async createTag(tag: UserTag): Promise<UserTag> {
    return this.create(tag);
  }

  async updateByTagId(tagId: string, update: Partial<UserTag>): Promise<UserTag | null> {
    const payload: UpdateQuery<UserTag> = {
      $set: {
        ...update,
        updatedAt: new Date().toISOString().slice(0, 19).replace('T', ' '),
      },
    };
    return this.updateOne({ tagId }, payload);
  }

  async deleteByTagId(tagId: string): Promise<boolean> {
    return this.deleteOne({ tagId });
  }
}
