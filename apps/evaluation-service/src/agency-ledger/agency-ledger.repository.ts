import { BaseRepository } from '@helpplay/mongo';
import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { FilterQuery, Model } from 'mongoose';

import { AgencyLedgerDirection, AgencyLedgerRecord } from './agency-ledger-record.entity';

export type AgencyLedgerAdminQuery = {
  agencyId?: string;
  direction?: AgencyLedgerDirection;
  createdFrom?: string;
  createdTo?: string;
};

@Injectable()
export class AgencyLedgerRepository extends BaseRepository<AgencyLedgerRecord> {
  constructor(@InjectModel(AgencyLedgerRecord.name) model: Model<AgencyLedgerRecord>) {
    super(model);
  }

  async findForAdmin(query: AgencyLedgerAdminQuery): Promise<AgencyLedgerRecord[]> {
    const filter: FilterQuery<AgencyLedgerRecord> = {};
    if (query.agencyId?.trim()) filter['agency.agencyId'] = query.agencyId;
    if (query.direction) filter.direction = query.direction;
    if (query.createdFrom || query.createdTo) {
      filter.createdAt = {};
      if (query.createdFrom) filter.createdAt.$gte = query.createdFrom;
      if (query.createdTo) filter.createdAt.$lte = query.createdTo;
    }

    const rows = await this.model
      .find(filter)
      .sort({ createdAt: -1 })
      .lean<AgencyLedgerRecord[]>()
      .exec();
    return rows as AgencyLedgerRecord[];
  }

  async deleteByLedgerRecordId(ledgerRecordId: string): Promise<boolean> {
    return this.deleteOne({ ledgerRecordId });
  }
}
