import { BaseRepository } from '@helpplay/mongo';
import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { FilterQuery, Model } from 'mongoose';

import {
  DynamicPost,
  DynamicPostAuditStatus,
  DynamicPostDataType,
  DynamicPostType,
} from './dynamic-post.entity';

export type DynamicPostAdminQuery = {
  dynamicType?: DynamicPostType;
  dataType?: DynamicPostDataType;
  auditStatus?: DynamicPostAuditStatus;
};

@Injectable()
export class DynamicPostsRepository extends BaseRepository<DynamicPost> {
  constructor(@InjectModel(DynamicPost.name) model: Model<DynamicPost>) {
    super(model);
  }

  async findForAdmin(query: DynamicPostAdminQuery): Promise<DynamicPost[]> {
    const filter: FilterQuery<DynamicPost> = {};
    if (query.dynamicType) filter.dynamicType = query.dynamicType;
    if (query.dataType) filter.dataType = query.dataType;
    if (query.auditStatus) filter.auditStatus = query.auditStatus;

    const rows = await this.model.find(filter).sort({ createdAt: -1 }).lean<DynamicPost[]>().exec();
    return rows as DynamicPost[];
  }

  async createVirtual(post: DynamicPost): Promise<DynamicPost> {
    return this.create(post);
  }

  async updateAuditStatus(
    postId: string,
    input: { auditStatus: DynamicPostAuditStatus; rejectReason: string },
  ): Promise<DynamicPost | null> {
    return this.updateOne(
      { postId },
      {
        $set: {
          auditStatus: input.auditStatus,
          rejectReason: input.rejectReason,
          updatedAt: new Date().toISOString().slice(0, 19).replace('T', ' '),
        },
      },
    );
  }

  async updateRecommend(postId: string, recommended: boolean): Promise<DynamicPost | null> {
    return this.updateOne(
      { postId },
      {
        $set: {
          recommended,
          updatedAt: new Date().toISOString().slice(0, 19).replace('T', ' '),
        },
      },
    );
  }

  async deleteByPostId(postId: string): Promise<boolean> {
    return this.deleteOne({ postId });
  }
}
