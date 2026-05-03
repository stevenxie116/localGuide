import { describe, expect, it, jest } from '@jest/globals';

import type { PlatformLedgerRecord } from './platform-ledger-record.entity';
import type { PlatformLedgerRepository } from './platform-ledger.repository';
import { PlatformLedgerService } from './platform-ledger.service';

const baseRecord: PlatformLedgerRecord = {
  ledgerRecordId: 'pl_1001',
  role: 'user',
  owner: {
    ownerId: 'u_1001',
    nickname: '兴义勇越l车 田 勇',
    avatar: '',
    gender: 'male',
  },
  direction: 'income',
  amount: 387.2,
  remark: '用户下单服务',
  orderNo: '202604271850021364',
  recordedAt: '2026-04-27 18:50:10',
  createdAt: '2026-04-27 18:50:10',
  updatedAt: '2026-04-27 18:50:10',
};

function createRepositoryMock(rows: PlatformLedgerRecord[]) {
  return {
    findForAdmin: jest.fn<() => Promise<PlatformLedgerRecord[]>>().mockResolvedValue(rows),
  } as unknown as jest.Mocked<PlatformLedgerRepository>;
}

describe('PlatformLedgerService', () => {
  it('returns filtered ledger rows with summary metrics', async () => {
    const repository = createRepositoryMock([baseRecord]);
    const service = new PlatformLedgerService(repository);

    const result = await service.list({
      direction: 'income',
      orderNo: '20260427',
      recordedFrom: '2026-04-01 00:00:00',
      recordedTo: '2026-04-30 23:59:59',
      role: 'user',
    });

    expect(repository.findForAdmin).toHaveBeenCalledWith({
      direction: 'income',
      orderNo: '20260427',
      recordedFrom: '2026-04-01 00:00:00',
      recordedTo: '2026-04-30 23:59:59',
      role: 'user',
    });
    expect(result.records[0]?.ledgerRecordId).toBe('pl_1001');
    expect(result.summary.totalIncome).toBe(387.2);
    expect(result.summary.totalExpense).toBe(0);
    expect(result.summary.profitStatus).toBe('profit');
  });
});
