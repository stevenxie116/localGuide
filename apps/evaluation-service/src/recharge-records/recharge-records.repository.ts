import { BaseRepository } from '@helpplay/mongo';
import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { FilterQuery, Model } from 'mongoose';

import {
  RechargePaymentMethod,
  RechargePaymentStatus,
  RechargeRecord,
} from './recharge-record.entity';

export type RechargeRecordAdminQuery = {
  rechargeNo?: string;
  userKeyword?: string;
  paymentMethod?: RechargePaymentMethod;
  paymentStatus?: RechargePaymentStatus;
  submittedFrom?: string;
  submittedTo?: string;
};

function escapeRegex(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function keywordRegex(value: string): RegExp {
  return new RegExp(escapeRegex(value.trim()), 'i');
}

@Injectable()
export class RechargeRecordsRepository extends BaseRepository<RechargeRecord> {
  constructor(@InjectModel(RechargeRecord.name) model: Model<RechargeRecord>) {
    super(model);
  }

  async findForAdmin(query: RechargeRecordAdminQuery): Promise<RechargeRecord[]> {
    const filter: FilterQuery<RechargeRecord> = {};
    const and: FilterQuery<RechargeRecord>[] = [];

    if (query.paymentMethod) filter.paymentMethod = query.paymentMethod;
    if (query.paymentStatus) filter.paymentStatus = query.paymentStatus;
    if (query.rechargeNo?.trim()) filter.rechargeNo = keywordRegex(query.rechargeNo);
    if (query.userKeyword?.trim()) {
      const regex = keywordRegex(query.userKeyword);
      and.push({
        $or: [{ 'user.nickname': regex }, { 'user.userId': regex }],
      });
    }
    if (query.submittedFrom || query.submittedTo) {
      filter.submittedAt = {};
      if (query.submittedFrom) filter.submittedAt.$gte = query.submittedFrom;
      if (query.submittedTo) filter.submittedAt.$lte = query.submittedTo;
    }
    if (and.length > 0) filter.$and = and;

    const rows = await this.model
      .find(filter)
      .sort({ submittedAt: -1 })
      .lean<RechargeRecord[]>()
      .exec();
    return rows as RechargeRecord[];
  }
}
