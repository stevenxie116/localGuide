import { Injectable, NotFoundException } from '@nestjs/common';

import {
  DistributorLedgerDirection,
  DistributorLedgerRecord,
} from './distributor-ledger-record.entity';
import { DistributorLedgerRepository } from './distributor-ledger.repository';
import { DistributorLedgerQueryDto } from './dto/distributor-ledger-query.dto';

export type DistributorLedgerOverview = {
  records: DistributorLedgerRecord[];
  statusTabs: Array<{
    status: '' | DistributorLedgerDirection;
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

function statusTabs(rows: DistributorLedgerRecord[]): DistributorLedgerOverview['statusTabs'] {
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

function summary(rows: DistributorLedgerRecord[]): DistributorLedgerOverview['summary'] {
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
export class DistributorLedgerService {
  constructor(private readonly repository: DistributorLedgerRepository) {}

  async list(query: DistributorLedgerQueryDto): Promise<DistributorLedgerOverview> {
    const rows = await this.repository.findForAdmin({
      distributorId: query.distributorId,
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
    if (!deleted) throw new NotFoundException('Distributor ledger record not found');
    return { deleted: true };
  }
}
