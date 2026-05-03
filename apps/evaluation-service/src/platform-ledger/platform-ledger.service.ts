import { Injectable } from '@nestjs/common';

import { PlatformLedgerQueryDto } from './dto/platform-ledger-query.dto';
import { PlatformLedgerDirection, PlatformLedgerRecord } from './platform-ledger-record.entity';
import { PlatformLedgerRepository } from './platform-ledger.repository';

export type PlatformLedgerOverview = {
  records: PlatformLedgerRecord[];
  summary: {
    totalIncome: number;
    totalExpense: number;
    profitStatus: 'profit' | 'loss';
    profitAmount: number;
  };
};

function summary(rows: PlatformLedgerRecord[]): PlatformLedgerOverview['summary'] {
  const totalIncome = rows
    .filter((item) => item.direction === 'income')
    .reduce((sum, item) => sum + item.amount, 0);
  const totalExpense = rows
    .filter((item) => item.direction === 'expense')
    .reduce((sum, item) => sum + item.amount, 0);
  const profitAmount = totalIncome - totalExpense;
  return {
    totalIncome,
    totalExpense,
    profitStatus: profitAmount >= 0 ? 'profit' : 'loss',
    profitAmount: Math.abs(profitAmount),
  };
}

@Injectable()
export class PlatformLedgerService {
  constructor(private readonly repository: PlatformLedgerRepository) {}

  async list(query: PlatformLedgerQueryDto): Promise<PlatformLedgerOverview> {
    const rows = await this.repository.findForAdmin({
      direction: query.direction as PlatformLedgerDirection | undefined,
      orderNo: query.orderNo,
      recordedFrom: query.recordedFrom,
      recordedTo: query.recordedTo,
      role: query.role,
    });
    return {
      records: rows,
      summary: summary(rows),
    };
  }
}
