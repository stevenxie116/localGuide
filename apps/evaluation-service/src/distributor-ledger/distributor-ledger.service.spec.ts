import { describe, expect, it, jest } from '@jest/globals';

import type { DistributorLedgerRecord } from './distributor-ledger-record.entity';
import type { DistributorLedgerRepository } from './distributor-ledger.repository';
import { DistributorLedgerService } from './distributor-ledger.service';

const incomeRecord: DistributorLedgerRecord = {
  ledgerRecordId: 'dl_1001',
  distributor: {
    distributorId: 'ds_1001',
    nickname: '杨先生',
    avatar: '',
    gender: 'male',
    phone: '15200000753',
  },
  direction: 'income',
  amount: 15.55,
  description: '下级邀请达人完成订单佣金',
  sourceOrderNo: '202512081559593612',
  sourceOrderAmount: 12767.6,
  createdAt: '2026-04-24 10:18:52',
  updatedAt: '2026-04-24 10:18:52',
};

const expenseRecord: DistributorLedgerRecord = {
  ...incomeRecord,
  ledgerRecordId: 'dl_1002',
  direction: 'expense',
  amount: 5.2,
  description: '人工扣减分销奖励',
  sourceOrderNo: '',
  sourceOrderAmount: 0,
  createdAt: '2026-04-24 11:18:52',
};

function createRepositoryMock(rows: DistributorLedgerRecord[]) {
  return {
    deleteByLedgerRecordId: jest.fn<() => Promise<boolean>>().mockResolvedValue(true),
    findForAdmin: jest.fn<() => Promise<DistributorLedgerRecord[]>>().mockResolvedValue(rows),
  } as unknown as jest.Mocked<DistributorLedgerRepository>;
}

describe('DistributorLedgerService', () => {
  it('returns filtered ledger rows with summary metrics and tabs', async () => {
    const repository = createRepositoryMock([incomeRecord, expenseRecord]);
    const service = new DistributorLedgerService(repository);

    const result = await service.list({
      createdFrom: '2026-04-01 00:00:00',
      createdTo: '2026-04-30 23:59:59',
      direction: 'income',
      distributorId: 'ds_1001',
    });

    expect(repository.findForAdmin).toHaveBeenCalledWith({
      createdFrom: '2026-04-01 00:00:00',
      createdTo: '2026-04-30 23:59:59',
      direction: 'income',
      distributorId: 'ds_1001',
    });
    expect(result.records).toHaveLength(2);
    expect(result.summary.totalIncome).toBe(15.55);
    expect(result.summary.totalExpense).toBe(5.2);
    expect(result.summary.netIncome).toBe(10.35);
    expect(result.summary.recordCount).toBe(2);
    expect(result.statusTabs).toEqual([
      { status: '', label: '全部', count: 2 },
      { status: 'income', label: '收入', count: 1 },
      { status: 'expense', label: '支出', count: 1 },
    ]);
  });

  it('deletes distributor ledger records by record id', async () => {
    const repository = createRepositoryMock([incomeRecord]);
    const service = new DistributorLedgerService(repository);

    const result = await service.delete('dl_1001');

    expect(repository.deleteByLedgerRecordId).toHaveBeenCalledWith('dl_1001');
    expect(result).toEqual({ deleted: true });
  });
});
