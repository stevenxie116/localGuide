import { BaseRepository } from '@helpplay/mongo';
import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { FilterQuery, Model } from 'mongoose';

import {
  ServiceReview,
  ServiceReviewAuditStatus,
  ServiceReviewType,
} from './service-review.entity';

export type ServiceReviewAdminQuery = {
  userKeyword?: string;
  escortKeyword?: string;
  reviewType?: ServiceReviewType;
  auditStatus?: ServiceReviewAuditStatus;
};

function escapeRegex(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function keywordRegex(value: string): RegExp {
  return new RegExp(escapeRegex(value.trim()), 'i');
}

@Injectable()
export class ServiceReviewsRepository extends BaseRepository<ServiceReview> {
  constructor(@InjectModel(ServiceReview.name) model: Model<ServiceReview>) {
    super(model);
  }

  async findForAdmin(query: ServiceReviewAdminQuery): Promise<ServiceReview[]> {
    const filter: FilterQuery<ServiceReview> = {};
    const and: FilterQuery<ServiceReview>[] = [];

    if (query.auditStatus) filter.auditStatus = query.auditStatus;
    if (query.reviewType) filter.reviewType = query.reviewType;
    if (query.userKeyword?.trim()) {
      const regex = keywordRegex(query.userKeyword);
      and.push({
        $or: [{ 'user.nickname': regex }, { 'user.userId': regex }],
      });
    }
    if (query.escortKeyword?.trim()) {
      const regex = keywordRegex(query.escortKeyword);
      and.push({
        $or: [{ 'escort.nickname': regex }, { 'escort.escortId': regex }],
      });
    }
    if (and.length > 0) filter.$and = and;

    const rows = await this.model
      .find(filter)
      .sort({ createdAt: -1 })
      .lean<ServiceReview[]>()
      .exec();
    return rows as ServiceReview[];
  }

  async createVirtual(review: ServiceReview): Promise<ServiceReview> {
    return this.create(review);
  }

  async updateAuditStatus(
    reviewId: string,
    input: { auditStatus: ServiceReviewAuditStatus; rejectReason: string },
  ): Promise<ServiceReview | null> {
    return this.updateOne(
      { reviewId },
      {
        $set: {
          auditStatus: input.auditStatus,
          rejectReason: input.rejectReason,
          updatedAt: new Date().toISOString().slice(0, 19).replace('T', ' '),
        },
      },
    );
  }

  async deleteByReviewId(reviewId: string): Promise<boolean> {
    return this.deleteOne({ reviewId });
  }
}
