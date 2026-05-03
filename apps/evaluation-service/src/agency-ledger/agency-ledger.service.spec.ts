import { describe, expect, it, jest } from '@jest/globals';

import type { AgencyLedgerRecord } from './agency-ledger-record.entity';
import type { AgencyLedgerRepository } from './agency-ledger.repository';
import { AgencyLedgerService } from './agency-ledger.service';

const incomeRecord: AgencyLedgerRecord = {
  ledgerRecordId: 'al_1001',
  agency: {
    agencyId: 'ag_1001',
    name: 'fox',
    avatar: '',
    gender: 'male',
    phone: '18000002062',
  },
  direction: 'income',
  amount: 150.34,
  description: '完成酒吧订单',
  sourceOrderNo: '202512081559593612',
  sourceOrderAmount: 12767.6,
  createdAt: '2026-04-24 10:18:52',
  updatedAt: '2026-04-24 10:18:52',
};

const expenseRecord: AgencyLedgerRecord = {
  ...incomeRecord,
  ledgerRecordId: 'al_1002',
  direction: 'expense',
  amount: 10.12,
  description: '人工扣减代理奖励',
  sourceOrderNo: '',
  sourceOrderAmount: 0,
  createdAt: '2026-04-24 11:18:52',
};

function createRepositoryMock(rows: AgencyLedgerRecord[]) {
  return {
    deleteByLedgerRecordId: jest.fn<() => Promise<boolean>>().mockResolvedValue(true),
    findForAdmin: jest.fn<() => Promise<AgencyLedgerRecord[]>>().mockResolvedValue(rows),
  } as unknown as jest.Mocked<AgencyLedgerRepository>;
}

describe('AgencyLedgerService', () => {
  it('returns filtered ledger rows with summary metrics and tabs', async () => {
    const repository = createRepositoryMock([incomeRecord, expenseRecord]);
    const service = new AgencyLedgerService(repository);

    const result = await service.list({
      agencyId: 'ag_1001',
      createdFrom: '2026-04-01 00:00:00',
      createdTo: '2026-04-30 23:59:59',
      direction: 'income',
    });

    expect(repository.findForAdmin).toHaveBeenCalledWith({
      agencyId: 'ag_1001',
      createdFrom: '2026-04-01 00:00:00',
      createdTo: '2026-04-30 23:59:59',
      direction: 'income',
    });
    expect(result.records).toHaveLength(2);
    expect(result.summary.totalIncome).toBe(150.34);
    expect(result.summary.totalExpense).toBe(10.12);
    expect(result.summary.netIncome).toBe(140.22);
    expect(result.summary.recordCount).toBe(2);
    expect(result.statusTabs).toEqual([
      { status: '', label: '全部', count: 2 },
      { status: 'income', label: '收入', count: 1 },
      { status: 'expense', label: '支出', count: 1 },
    ]);
  });

  it('deletes agency ledger records by record id', async () => {
    const repository = createRepositoryMock([incomeRecord]);
    const service = new AgencyLedgerService(repository);

    const result = await service.delete('al_1001');

    expect(repository.deleteByLedgerRecordId).toHaveBeenCalledWith('al_1001');
    expect(result).toEqual({ deleted: true });
  });
});
