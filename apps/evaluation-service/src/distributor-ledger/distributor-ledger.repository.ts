import { BaseRepository } from '@helpplay/mongo';
import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { FilterQuery, Model } from 'mongoose';

import {
  DistributorLedgerDirection,
  DistributorLedgerRecord,
} from './distributor-ledger-record.entity';

export type DistributorLedgerAdminQuery = {
  distributorId?: string;
  direction?: DistributorLedgerDirection;
  createdFrom?: string;
  createdTo?: string;
};

@Injectable()
export class DistributorLedgerRepository extends BaseRepository<DistributorLedgerRecord> {
  constructor(@InjectModel(DistributorLedgerRecord.name) model: Model<DistributorLedgerRecord>) {
    super(model);
  }

  async findForAdmin(query: DistributorLedgerAdminQuery): Promise<DistributorLedgerRecord[]> {
    const filter: FilterQuery<DistributorLedgerRecord> = {};
    if (query.distributorId?.trim()) filter['distributor.distributorId'] = query.distributorId;
    if (query.direction) filter.direction = query.direction;
    if (query.createdFrom || query.createdTo) {
      filter.createdAt = {};
      if (query.createdFrom) filter.createdAt.$gte = query.createdFrom;
      if (query.createdTo) filter.createdAt.$lte = query.createdTo;
    }

    const rows = await this.model
      .find(filter)
      .sort({ createdAt: -1 })
      .lean<DistributorLedgerRecord[]>()
      .exec();
    return rows as DistributorLedgerRecord[];
  }

  async deleteByLedgerRecordId(ledgerRecordId: string): Promise<boolean> {
    return this.deleteOne({ ledgerRecordId });
  }
}
