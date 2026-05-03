import { BaseRepository } from '@helpplay/mongo';
import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { FilterQuery, Model, UpdateQuery } from 'mongoose';

import { ServiceReviewTag } from './service-review-tag.entity';

export type ServiceReviewTagAdminQuery = {
  tagName?: string;
};

function escapeRegex(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

@Injectable()
export class ServiceReviewTagsRepository extends BaseRepository<ServiceReviewTag> {
  constructor(@InjectModel(ServiceReviewTag.name) model: Model<ServiceReviewTag>) {
    super(model);
  }

  async findForAdmin(query: ServiceReviewTagAdminQuery): Promise<ServiceReviewTag[]> {
    const filter: FilterQuery<ServiceReviewTag> = {};
    if (query.tagName?.trim()) {
      filter.tagName = new RegExp(escapeRegex(query.tagName.trim()), 'i');
    }
    const rows = await this.model.find(filter).sort({ sort: 1, tagId: -1 }).lean().exec();
    return rows as ServiceReviewTag[];
  }

  async createTag(tag: ServiceReviewTag): Promise<ServiceReviewTag> {
    return this.create(tag);
  }

  async updateByTagId(
    tagId: string,
    update: Partial<ServiceReviewTag>,
  ): Promise<ServiceReviewTag | null> {
    const payload: UpdateQuery<ServiceReviewTag> = {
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
