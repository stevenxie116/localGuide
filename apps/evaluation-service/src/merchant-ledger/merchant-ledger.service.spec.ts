import { describe, expect, it, jest } from '@jest/globals';

import type { MerchantLedgerRecord } from './merchant-ledger-record.entity';
import type { MerchantLedgerRepository } from './merchant-ledger.repository';
import { MerchantLedgerService } from './merchant-ledger.service';

const incomeRecord: MerchantLedgerRecord = {
  ledgerRecordId: 'ml_1001',
  merchant: {
    merchantId: 'merchant_1001',
    shopName: '初克棋牌',
    avatar: '',
    phone: '0871658635',
  },
  paymentMethod: 'balance',
  direction: 'income',
  amount: 50,
  balanceAfter: 50,
  sceneType: 'user_order',
  remark: '订单核销完成入账',
  createdAt: '2024-08-15 10:32:49',
  updatedAt: '2024-08-15 10:32:49',
};

const expenseRecord: MerchantLedgerRecord = {
  ...incomeRecord,
  ledgerRecordId: 'ml_1002',
  paymentMethod: 'wechat',
  direction: 'expense',
  amount: 0.1,
  balanceAfter: 49.9,
  sceneType: 'merchant_withdrawal',
  remark: '商家提现',
  createdAt: '2024-08-15 10:44:48',
};

function createRepositoryMock(rows: MerchantLedgerRecord[]) {
  return {
    deleteByLedgerRecordId: jest.fn<() => Promise<boolean>>().mockResolvedValue(true),
    findForAdmin: jest.fn<() => Promise<MerchantLedgerRecord[]>>().mockResolvedValue(rows),
  } as unknown as jest.Mocked<MerchantLedgerRepository>;
}

describe('MerchantLedgerService', () => {
  it('returns filtered ledger rows with summary metrics and tabs', async () => {
    const repository = createRepositoryMock([incomeRecord, expenseRecord]);
    const service = new MerchantLedgerService(repository);

    const result = await service.list({
      merchantId: 'merchant_1001',
      paymentMethod: 'balance',
      direction: 'income',
      createdFrom: '2024-08-01 00:00:00',
      createdTo: '2024-08-31 23:59:59',
    });

    expect(repository.findForAdmin).toHaveBeenCalledWith({
      merchantId: 'merchant_1001',
      paymentMethod: 'balance',
      direction: 'income',
      createdFrom: '2024-08-01 00:00:00',
      createdTo: '2024-08-31 23:59:59',
    });
    expect(result.records).toHaveLength(2);
    expect(result.summary.totalIncome).toBe(50);
    expect(result.summary.totalExpense).toBe(0.1);
    expect(result.summary.netIncome).toBe(49.9);
    expect(result.summary.recordCount).toBe(2);
    expect(result.statusTabs).toEqual([
      { status: '', label: '全部', count: 2 },
      { status: 'income', label: '收入', count: 1 },
      { status: 'expense', label: '支出', count: 1 },
    ]);
  });

  it('deletes merchant ledger records by record id', async () => {
    const repository = createRepositoryMock([incomeRecord]);
    const service = new MerchantLedgerService(repository);

    const result = await service.delete('ml_1001');

    expect(repository.deleteByLedgerRecordId).toHaveBeenCalledWith('ml_1001');
    expect(result).toEqual({ deleted: true });
  });
});
