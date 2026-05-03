import { BaseRepository } from '@helpplay/mongo';
import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { FilterQuery, Model } from 'mongoose';

import { WithdrawalAccount, WithdrawalAccountType } from './withdrawal-account.entity';

export type WithdrawalAccountAdminQuery = {
  accountType?: WithdrawalAccountType;
  accountNo?: string;
  phone?: string;
};

function escapeRegex(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function keywordRegex(value: string): RegExp {
  return new RegExp(escapeRegex(value.trim()), 'i');
}

@Injectable()
export class WithdrawalAccountsRepository extends BaseRepository<WithdrawalAccount> {
  constructor(@InjectModel(WithdrawalAccount.name) model: Model<WithdrawalAccount>) {
    super(model);
  }

  async findForAdmin(query: WithdrawalAccountAdminQuery): Promise<WithdrawalAccount[]> {
    const filter: FilterQuery<WithdrawalAccount> = {};
    if (query.accountType) filter.accountType = query.accountType;
    if (query.accountNo?.trim()) filter.accountNo = keywordRegex(query.accountNo);
    if (query.phone?.trim()) filter.phone = keywordRegex(query.phone);

    const rows = await this.model
      .find(filter)
      .sort({ updatedAt: -1 })
      .lean<WithdrawalAccount[]>()
      .exec();
    return rows as WithdrawalAccount[];
  }

  async updateAccount(
    withdrawalAccountId: string,
    patch: Partial<WithdrawalAccount>,
  ): Promise<WithdrawalAccount | null> {
    return this.updateOne(
      { withdrawalAccountId },
      {
        $set: {
          ...patch,
          updatedAt: new Date().toISOString().slice(0, 19).replace('T', ' '),
        },
      },
    );
  }

  async deleteByWithdrawalAccountId(withdrawalAccountId: string): Promise<boolean> {
    return this.deleteOne({ withdrawalAccountId });
  }
}
