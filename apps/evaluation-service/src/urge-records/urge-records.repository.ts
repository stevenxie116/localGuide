import { BaseRepository } from '@helpplay/mongo';
import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { FilterQuery, Model } from 'mongoose';

import { UrgeRecord } from './urge-record.entity';

export type UrgeRecordAdminQuery = {
  orderNo?: string;
};

function escapeRegex(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function keywordRegex(value: string): RegExp {
  return new RegExp(escapeRegex(value.trim()), 'i');
}

@Injectable()
export class UrgeRecordsRepository extends BaseRepository<UrgeRecord> {
  constructor(@InjectModel(UrgeRecord.name) model: Model<UrgeRecord>) {
    super(model);
  }

  async findForAdmin(query: UrgeRecordAdminQuery): Promise<UrgeRecord[]> {
    const filter: FilterQuery<UrgeRecord> = {};
    if (query.orderNo?.trim()) {
      filter.orderNo = keywordRegex(query.orderNo);
    }

    const rows = await this.model.find(filter).sort({ urgedAt: -1 }).lean<UrgeRecord[]>().exec();
    return rows as UrgeRecord[];
  }
}
