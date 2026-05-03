import { BaseRepository } from '@helpplay/mongo';
import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { FilterQuery, Model } from 'mongoose';

import {
  EscortLedgerChangeType,
  EscortLedgerDirection,
  EscortLedgerRecord,
} from './escort-ledger-record.entity';

export type EscortLedgerAdminQuery = {
  escortKeyword?: string;
  direction?: EscortLedgerDirection;
  changeType?: EscortLedgerChangeType;
  sourceOrderNo?: string;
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
export class EscortLedgerRepository extends BaseRepository<EscortLedgerRecord> {
  constructor(@InjectModel(EscortLedgerRecord.name) model: Model<EscortLedgerRecord>) {
    super(model);
  }

  async findForAdmin(query: EscortLedgerAdminQuery): Promise<EscortLedgerRecord[]> {
    const filter: FilterQuery<EscortLedgerRecord> = {};
    if (query.escortKeyword?.trim()) {
      const matcher = keywordRegex(query.escortKeyword);
      filter.$or = [{ 'escort.nickname': matcher }, { 'escort.phone': matcher }];
    }
    if (query.direction) filter.direction = query.direction;
    if (query.changeType) filter.changeType = query.changeType;
    if (query.sourceOrderNo?.trim()) filter.sourceOrderNo = keywordRegex(query.sourceOrderNo);
    if (query.recordedFrom || query.recordedTo) {
      filter.recordedAt = {};
      if (query.recordedFrom) filter.recordedAt.$gte = query.recordedFrom;
      if (query.recordedTo) filter.recordedAt.$lte = query.recordedTo;
    }

    const rows = await this.model
      .find(filter)
      .sort({ recordedAt: -1 })
      .lean<EscortLedgerRecord[]>()
      .exec();
    return rows as EscortLedgerRecord[];
  }
}
