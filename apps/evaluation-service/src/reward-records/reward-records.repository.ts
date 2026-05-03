import { BaseRepository } from '@helpplay/mongo';
import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { FilterQuery, Model } from 'mongoose';

import { RewardRecord } from './reward-record.entity';

export type RewardRecordAdminQuery = {
  escortKeyword?: string;
  rewardedFrom?: string;
  rewardedTo?: string;
  sourceOrderNo?: string;
  userKeyword?: string;
};

function escapeRegex(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function keywordRegex(value: string): RegExp {
  return new RegExp(escapeRegex(value.trim()), 'i');
}

@Injectable()
export class RewardRecordsRepository extends BaseRepository<RewardRecord> {
  constructor(@InjectModel(RewardRecord.name) model: Model<RewardRecord>) {
    super(model);
  }

  async findForAdmin(query: RewardRecordAdminQuery): Promise<RewardRecord[]> {
    const filter: FilterQuery<RewardRecord> = {};
    const and: FilterQuery<RewardRecord>[] = [];

    if (query.sourceOrderNo?.trim()) {
      filter.sourceOrderNo = keywordRegex(query.sourceOrderNo);
    }
    if (query.userKeyword?.trim()) {
      const regex = keywordRegex(query.userKeyword);
      and.push({
        $or: [{ 'user.nickname': regex }, { 'user.phone': regex }, { 'user.userId': regex }],
      });
    }
    if (query.escortKeyword?.trim()) {
      const regex = keywordRegex(query.escortKeyword);
      and.push({
        $or: [{ 'escort.nickname': regex }, { 'escort.escortId': regex }],
      });
    }
    if (query.rewardedFrom || query.rewardedTo) {
      filter.rewardedAt = {};
      if (query.rewardedFrom) filter.rewardedAt.$gte = query.rewardedFrom;
      if (query.rewardedTo) filter.rewardedAt.$lte = query.rewardedTo;
    }
    if (and.length > 0) filter.$and = and;

    const rows = await this.model
      .find(filter)
      .sort({ rewardedAt: -1 })
      .lean<RewardRecord[]>()
      .exec();
    return rows as RewardRecord[];
  }
}
