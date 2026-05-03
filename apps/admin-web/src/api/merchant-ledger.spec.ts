import { beforeEach, describe, expect, it, vi } from 'vitest';

const get = vi.fn();
const remove = vi.fn();

vi.mock('./http', () => ({
  http: {
    delete: remove,
    get,
  },
}));

describe('merchant ledger api', () => {
  beforeEach(() => {
    get.mockReset();
    remove.mockReset();
  });

  it('fetches merchant ledger records from the finance admin endpoint', async () => {
    get.mockResolvedValue({
      data: {
        data: {
          records: [{ ledgerRecordId: 'ml_1001' }],
          statusTabs: [
            { status: '', label: '全部', count: 1 },
            { status: 'income', label: '收入', count: 1 },
            { status: 'expense', label: '支出', count: 0 },
          ],
          summary: {
            netIncome: 50,
            recordCount: 1,
            totalExpense: 0,
            totalIncome: 50,
          },
        },
      },
    });

    const { fetchMerchantLedger } = await import('./merchant-ledger');
    const result = await fetchMerchantLedger({
      merchantId: 'merchant_1001',
      paymentMethod: 'balance',
      direction: 'income',
      createdFrom: '2026-04-01 00:00:00',
      createdTo: '2026-04-30 23:59:59',
    });

    expect(get).toHaveBeenCalledWith('/admin/finance/merchant-ledger', {
      params: {
        merchantId: 'merchant_1001',
        paymentMethod: 'balance',
        direction: 'income',
        createdFrom: '2026-04-01 00:00:00',
        createdTo: '2026-04-30 23:59:59',
      },
    });
    expect(result.records[0]?.ledgerRecordId).toBe('ml_1001');
    expect(result.summary.netIncome).toBe(50);
  });

  it('deletes merchant ledger records by id', async () => {
    remove.mockResolvedValue({ data: { data: { deleted: true } } });

    const { deleteMerchantLedgerRecord } = await import('./merchant-ledger');
    const result = await deleteMerchantLedgerRecord('ml_1001');

    expect(remove).toHaveBeenCalledWith('/admin/finance/merchant-ledger/ml_1001');
    expect(result.deleted).toBe(true);
  });
});
