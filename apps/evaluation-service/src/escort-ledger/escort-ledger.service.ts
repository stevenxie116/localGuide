import { Injectable } from '@nestjs/common';

import { EscortLedgerQueryDto } from './dto/escort-ledger-query.dto';
import { EscortLedgerDirection, EscortLedgerRecord } from './escort-ledger-record.entity';
import { EscortLedgerRepository } from './escort-ledger.repository';

export type EscortLedgerOverview = {
  records: EscortLedgerRecord[];
  statusTabs: Array<{
    status: '' | EscortLedgerDirection;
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

function statusTabs(rows: EscortLedgerRecord[]): EscortLedgerOverview['statusTabs'] {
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

function summary(rows: EscortLedgerRecord[]): EscortLedgerOverview['summary'] {
  const totalIncome = rows
    .filter((item) => item.direction === 'income')
    .reduce((sum, item) => sum + item.changeAmount, 0);
  const totalExpense = rows
    .filter((item) => item.direction === 'expense')
    .reduce((sum, item) => sum + item.changeAmount, 0);
  return {
    totalIncome,
    totalExpense,
    netIncome: totalIncome - totalExpense,
    recordCount: rows.length,
  };
}

@Injectable()
export class EscortLedgerService {
  constructor(private readonly repository: EscortLedgerRepository) {}

  async list(query: EscortLedgerQueryDto): Promise<EscortLedgerOverview> {
    const rows = await this.repository.findForAdmin({
      changeType: query.changeType,
      direction: query.direction,
      escortKeyword: query.escortKeyword,
      recordedFrom: query.recordedFrom,
      recordedTo: query.recordedTo,
      sourceOrderNo: query.sourceOrderNo,
    });
    return {
      records: rows,
      statusTabs: statusTabs(rows),
      summary: summary(rows),
    };
  }
}
