import { BaseRepository } from '@helpplay/mongo';
import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { FilterQuery, Model } from 'mongoose';

import { BrowsingRecord } from './browsing-record.entity';

export type BrowsingRecordAdminQuery = {
  userKeyword?: string;
};

function escapeRegex(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function keywordRegex(value: string): RegExp {
  return new RegExp(escapeRegex(value.trim()), 'i');
}

@Injectable()
export class BrowsingRecordsRepository extends BaseRepository<BrowsingRecord> {
  constructor(@InjectModel(BrowsingRecord.name) model: Model<BrowsingRecord>) {
    super(model);
  }

  async findForAdmin(query: BrowsingRecordAdminQuery): Promise<BrowsingRecord[]> {
    const filter: FilterQuery<BrowsingRecord> = {};
    if (query.userKeyword?.trim()) {
      const regex = keywordRegex(query.userKeyword);
      filter.$or = [{ 'user.nickname': regex }, { 'user.phone': regex }, { 'user.userId': regex }];
    }

    const rows = await this.model
      .find(filter)
      .sort({ latestViewedAt: -1 })
      .lean<BrowsingRecord[]>()
      .exec();
    return rows as BrowsingRecord[];
  }

  async deleteByBrowseRecordId(browseRecordId: string): Promise<boolean> {
    return this.deleteOne({ browseRecordId });
  }
}
