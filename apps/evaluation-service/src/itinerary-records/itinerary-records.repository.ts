import { BaseRepository } from '@helpplay/mongo';
import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { FilterQuery, Model } from 'mongoose';

import { ItineraryRecord } from './itinerary-record.entity';

export type ItineraryRecordAdminQuery = {
  orderNo?: string;
  escortKeyword?: string;
};

function escapeRegex(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function keywordRegex(value: string): RegExp {
  return new RegExp(escapeRegex(value.trim()), 'i');
}

@Injectable()
export class ItineraryRecordsRepository extends BaseRepository<ItineraryRecord> {
  constructor(@InjectModel(ItineraryRecord.name) model: Model<ItineraryRecord>) {
    super(model);
  }

  async findForAdmin(query: ItineraryRecordAdminQuery): Promise<ItineraryRecord[]> {
    const filter: FilterQuery<ItineraryRecord> = {};
    const and: FilterQuery<ItineraryRecord>[] = [];

    if (query.orderNo?.trim()) {
      filter.orderNo = keywordRegex(query.orderNo);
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
      .sort({ acceptedAt: -1 })
      .lean<ItineraryRecord[]>()
      .exec();
    return rows as ItineraryRecord[];
  }
}
