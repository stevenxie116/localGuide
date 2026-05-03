import { Injectable, NotFoundException } from '@nestjs/common';

import { AgencyLedgerDirection, AgencyLedgerRecord } from './agency-ledger-record.entity';
import { AgencyLedgerRepository } from './agency-ledger.repository';
import { AgencyLedgerQueryDto } from './dto/agency-ledger-query.dto';

export type AgencyLedgerOverview = {
  records: AgencyLedgerRecord[];
  statusTabs: Array<{
    status: '' | AgencyLedgerDirection;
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

function statusTabs(rows: AgencyLedgerRecord[]): AgencyLedgerOverview['statusTabs'] {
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

function summary(rows: AgencyLedgerRecord[]): AgencyLedgerOverview['summary'] {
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
export class AgencyLedgerService {
  constructor(private readonly repository: AgencyLedgerRepository) {}

  async list(query: AgencyLedgerQueryDto): Promise<AgencyLedgerOverview> {
    const rows = await this.repository.findForAdmin({
      agencyId: query.agencyId,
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
    if (!deleted) throw new NotFoundException('Agency ledger record not found');
    return { deleted: true };
  }
}
