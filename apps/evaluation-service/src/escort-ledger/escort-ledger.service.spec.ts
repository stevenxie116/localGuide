import { describe, expect, it, jest } from '@jest/globals';

import type { EscortLedgerRecord } from './escort-ledger-record.entity';
import type { EscortLedgerRepository } from './escort-ledger.repository';
import { EscortLedgerService } from './escort-ledger.service';

const incomeRecord: EscortLedgerRecord = {
  ledgerRecordId: 'el_1001',
  escort: {
    escortId: 'escort_1001',
    nickname: '小鹿',
    avatar: '',
    gender: 'female',
    level: '金牌',
    phone: '13800001111',
  },
  direction: 'income',
  changeAmount: 1688.66,
  changeType: 'commission',
  sourceOrderNo: 'SO202604290001',
  description: '服务订单佣金入账',
  balanceAfter: 9288.12,
  recordedAt: '2026-04-29 10:00:00',
  createdAt: '2026-04-29 10:00:00',
  updatedAt: '2026-04-29 10:00:00',
};

const expenseRecord: EscortLedgerRecord = {
  ...incomeRecord,
  ledgerRecordId: 'el_1002',
  direction: 'expense',
  changeAmount: 200,
  changeType: 'withdrawal',
  description: '提现扣减',
  balanceAfter: 9088.12,
  recordedAt: '2026-04-29 11:00:00',
};

function createRepositoryMock(rows: EscortLedgerRecord[]) {
  return {
    findForAdmin: jest.fn<() => Promise<EscortLedgerRecord[]>>().mockResolvedValue(rows),
  } as unknown as jest.Mocked<EscortLedgerRepository>;
}

describe('EscortLedgerService', () => {
  it('returns filtered ledger rows with summary metrics and tabs', async () => {
    const repository = createRepositoryMock([incomeRecord, expenseRecord]);
    const service = new EscortLedgerService(repository);

    const result = await service.list({
      changeType: 'commission',
      direction: 'income',
      escortKeyword: '小鹿',
      recordedFrom: '2026-04-01 00:00:00',
      recordedTo: '2026-04-30 23:59:59',
      sourceOrderNo: 'SO202604290001',
    });

    expect(repository.findForAdmin).toHaveBeenCalledWith({
      changeType: 'commission',
      direction: 'income',
      escortKeyword: '小鹿',
      recordedFrom: '2026-04-01 00:00:00',
      recordedTo: '2026-04-30 23:59:59',
      sourceOrderNo: 'SO202604290001',
    });
    expect(result.records).toHaveLength(2);
    expect(result.summary.totalIncome).toBe(1688.66);
    expect(result.summary.totalExpense).toBe(200);
    expect(result.summary.netIncome).toBe(1488.66);
    expect(result.summary.recordCount).toBe(2);
    expect(result.statusTabs).toEqual([
      { status: '', label: '全部', count: 2 },
      { status: 'income', label: '收入', count: 1 },
      { status: 'expense', label: '支出', count: 1 },
    ]);
  });
});
