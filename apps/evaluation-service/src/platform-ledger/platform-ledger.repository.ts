import { BaseRepository } from '@helpplay/mongo';
import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { FilterQuery, Model } from 'mongoose';

import {
  PlatformLedgerDirection,
  PlatformLedgerRecord,
  PlatformLedgerRole,
} from './platform-ledger-record.entity';

export type PlatformLedgerAdminQuery = {
  role?: PlatformLedgerRole;
  direction?: PlatformLedgerDirection;
  orderNo?: string;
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
export class PlatformLedgerRepository extends BaseRepository<PlatformLedgerRecord> {
  constructor(@InjectModel(PlatformLedgerRecord.name) model: Model<PlatformLedgerRecord>) {
    super(model);
  }

  async findForAdmin(query: PlatformLedgerAdminQuery): Promise<PlatformLedgerRecord[]> {
    const filter: FilterQuery<PlatformLedgerRecord> = {};
    if (query.role) filter.role = query.role;
    if (query.direction) filter.direction = query.direction;
    if (query.orderNo?.trim()) filter.orderNo = keywordRegex(query.orderNo);
    if (query.recordedFrom || query.recordedTo) {
      filter.recordedAt = {};
      if (query.recordedFrom) filter.recordedAt.$gte = query.recordedFrom;
      if (query.recordedTo) filter.recordedAt.$lte = query.recordedTo;
    }

    const rows = await this.model
      .find(filter)
      .sort({ recordedAt: -1 })
      .lean<PlatformLedgerRecord[]>()
      .exec();
    return rows as PlatformLedgerRecord[];
  }
}
