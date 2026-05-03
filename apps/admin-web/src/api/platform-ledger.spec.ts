import { beforeEach, describe, expect, it, vi } from 'vitest';

const get = vi.fn();

vi.mock('./http', () => ({
  http: {
    get,
  },
}));

describe('platform ledger api', () => {
  beforeEach(() => {
    get.mockReset();
  });

  it('fetches platform ledger records from the finance admin endpoint', async () => {
    get.mockResolvedValue({
      data: {
        data: {
          records: [{ ledgerRecordId: 'pl_1001' }],
          summary: {
            profitAmount: 2661.98,
            profitStatus: 'profit',
            totalExpense: 2457.32,
            totalIncome: 5119.3,
          },
        },
      },
    });

    const { fetchPlatformLedger } = await import('./platform-ledger');
    const result = await fetchPlatformLedger({
      direction: 'income',
      orderNo: '20260427',
      recordedFrom: '2026-04-01 00:00:00',
      recordedTo: '2026-04-30 23:59:59',
      role: 'user',
    });

    expect(get).toHaveBeenCalledWith('/admin/finance/platform-ledger', {
      params: {
        direction: 'income',
        orderNo: '20260427',
        recordedFrom: '2026-04-01 00:00:00',
        recordedTo: '2026-04-30 23:59:59',
        role: 'user',
      },
    });
    expect(result.records[0]?.ledgerRecordId).toBe('pl_1001');
    expect(result.summary.profitAmount).toBe(2661.98);
  });
});
