import { BaseRepository } from '@helpplay/mongo';
import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { FilterQuery, Model } from 'mongoose';

import { RefundRecord, RefundRecordOrderType, RefundRecordStatus } from './refund-record.entity';

export type RefundRecordAdminQuery = {
  refundNo?: string;
  sourceOrderNo?: string;
  userKeyword?: string;
  orderType?: RefundRecordOrderType;
  refundStatus?: RefundRecordStatus;
  recordedFrom?: string;
  recordedTo?: string;
};

function escapeRegex(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function keywordRegex(value: string): RegExp {
  return new RegExp(escapeRegex(value.trim()), 'i');
}

@Injectable()
export class RefundRecordsRepository extends BaseRepository<RefundRecord> {
  constructor(@InjectModel(RefundRecord.name) model: Model<RefundRecord>) {
    super(model);
  }

  async findForAdmin(query: RefundRecordAdminQuery): Promise<RefundRecord[]> {
    const filter: FilterQuery<RefundRecord> = {};
    const and: FilterQuery<RefundRecord>[] = [];

    if (query.orderType) filter.orderType = query.orderType;
    if (query.refundStatus) filter.refundStatus = query.refundStatus;
    if (query.refundNo?.trim()) filter.refundNo = keywordRegex(query.refundNo);
    if (query.sourceOrderNo?.trim()) filter.sourceOrderNo = keywordRegex(query.sourceOrderNo);
    if (query.userKeyword?.trim()) {
      const regex = keywordRegex(query.userKeyword);
      and.push({ $or: [{ 'user.nickname': regex }, { 'user.userId': regex }] });
    }
    if (query.recordedFrom || query.recordedTo) {
      filter.recordedAt = {};
      if (query.recordedFrom) filter.recordedAt.$gte = query.recordedFrom;
      if (query.recordedTo) filter.recordedAt.$lte = query.recordedTo;
    }
    if (and.length > 0) filter.$and = and;

    const rows = await this.model
      .find(filter)
      .sort({ recordedAt: -1 })
      .lean<RefundRecord[]>()
      .exec();
    return rows as RefundRecord[];
  }
}
