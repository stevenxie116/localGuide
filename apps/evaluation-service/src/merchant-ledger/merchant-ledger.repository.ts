import { BaseRepository } from '@helpplay/mongo';
import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { FilterQuery, Model } from 'mongoose';

import {
  MerchantLedgerDirection,
  MerchantLedgerPaymentMethod,
  MerchantLedgerRecord,
} from './merchant-ledger-record.entity';

export type MerchantLedgerAdminQuery = {
  merchantId?: string;
  paymentMethod?: MerchantLedgerPaymentMethod;
  direction?: MerchantLedgerDirection;
  createdFrom?: string;
  createdTo?: string;
};

@Injectable()
export class MerchantLedgerRepository extends BaseRepository<MerchantLedgerRecord> {
  constructor(@InjectModel(MerchantLedgerRecord.name) model: Model<MerchantLedgerRecord>) {
    super(model);
  }

  async findForAdmin(query: MerchantLedgerAdminQuery): Promise<MerchantLedgerRecord[]> {
    const filter: FilterQuery<MerchantLedgerRecord> = {};
    if (query.merchantId?.trim()) filter['merchant.merchantId'] = query.merchantId;
    if (query.paymentMethod) filter.paymentMethod = query.paymentMethod;
    if (query.direction) filter.direction = query.direction;
    if (query.createdFrom || query.createdTo) {
      filter.createdAt = {};
      if (query.createdFrom) filter.createdAt.$gte = query.createdFrom;
      if (query.createdTo) filter.createdAt.$lte = query.createdTo;
    }

    const rows = await this.model
      .find(filter)
      .sort({ createdAt: -1 })
      .lean<MerchantLedgerRecord[]>()
      .exec();
    return rows as MerchantLedgerRecord[];
  }

  async deleteByLedgerRecordId(ledgerRecordId: string): Promise<boolean> {
    return this.deleteOne({ ledgerRecordId });
  }
}
