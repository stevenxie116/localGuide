import { Injectable, NotFoundException } from '@nestjs/common';

import { MerchantLedgerQueryDto } from './dto/merchant-ledger-query.dto';
import { MerchantLedgerDirection, MerchantLedgerRecord } from './merchant-ledger-record.entity';
import { MerchantLedgerRepository } from './merchant-ledger.repository';

export type MerchantLedgerOverview = {
  records: MerchantLedgerRecord[];
  statusTabs: Array<{
    status: '' | MerchantLedgerDirection;
    label: string;
    count: number;
  }>;
  summary: {
    totalIncome: number;
    totalExpense: number;
    netIncome: number;
    recordCount: number;
  };
};

function statusTabs(rows: MerchantLedgerRecord[]): MerchantLedgerOverview['statusTabs'] {
  return [
    { status: '', label: '全部', count: rows.length },
    {
      status: 'income',
      label: '收入',
      count: rows.filter((item) => item.direction === 'income').length,
    },
    {
      status: 'expense',
      label: '支出',
      count: rows.filter((item) => item.direction === 'expense').length,
    },
  ];
}

function summary(rows: MerchantLedgerRecord[]): MerchantLedgerOverview['summary'] {
  const totalIncome = rows
    .filter((item) => item.direction === 'income')
    .reduce((sum, item) => sum + item.amount, 0);
  const totalExpense = rows
    .filter((item) => item.direction === 'expense')
    .reduce((sum, item) => sum + item.amount, 0);
  const netIncome = Number((totalIncome - totalExpense).toFixed(2));

  return {
    totalIncome,
    totalExpense,
    netIncome,
    recordCount: rows.length,
  };
}

@Injectable()
export class MerchantLedgerService {
  constructor(private readonly repository: MerchantLedgerRepository) {}

  async list(query: MerchantLedgerQueryDto): Promise<MerchantLedgerOverview> {
    const rows = await this.repository.findForAdmin({
      merchantId: query.merchantId,
      paymentMethod: query.paymentMethod,
      direction: query.direction,
      createdFrom: query.createdFrom,
      createdTo: query.createdTo,
    });
    return {
      records: rows,
      statusTabs: statusTabs(rows),
      summary: summary(rows),
    };
  }

  async delete(ledgerRecordId: string): Promise<{ deleted: true }> {
    const deleted = await this.repository.deleteByLedgerRecordId(ledgerRecordId);
    if (!deleted) throw new NotFoundException('Merchant ledger record not found');
    return { deleted: true };
  }
}
