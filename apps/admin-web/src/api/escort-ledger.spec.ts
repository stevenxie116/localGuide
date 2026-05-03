import { beforeEach, describe, expect, it, vi } from 'vitest';

const get = vi.fn();

vi.mock('./http', () => ({
  http: {
    get,
  },
}));

describe('escort ledger api', () => {
  beforeEach(() => {
    get.mockReset();
  });

  it('fetches escort ledger records from the finance admin endpoint', async () => {
    get.mockResolvedValue({
      data: {
        data: {
          records: [{ ledgerRecordId: 'el_1001' }],
          statusTabs: [
            { status: '', label: '全部', count: 1 },
            { status: 'income', label: '收入', count: 1 },
            { status: 'expense', label: '支出', count: 0 },
          ],
          summary: {
            netIncome: 1588.66,
            recordCount: 1,
            totalExpense: 0,
            totalIncome: 1588.66,
          },
        },
      },
    });

    const { fetchEscortLedger } = await import('./escort-ledger');
    const result = await fetchEscortLedger({
      changeType: 'commission',
      direction: 'income',
      escortKeyword: '小鹿',
      recordedFrom: '2026-04-01 00:00:00',
      recordedTo: '2026-04-30 23:59:59',
      sourceOrderNo: 'SO202604290001',
    });

    expect(get).toHaveBeenCalledWith('/admin/finance/escort-ledger', {
      params: {
        changeType: 'commission',
        direction: 'income',
        escortKeyword: '小鹿',
        recordedFrom: '2026-04-01 00:00:00',
        recordedTo: '2026-04-30 23:59:59',
        sourceOrderNo: 'SO202604290001',
      },
    });
    expect(result.records[0]?.ledgerRecordId).toBe('el_1001');
    expect(result.summary.netIncome).toBe(1588.66);
    expect(result.statusTabs[1]?.count).toBe(1);
  });
});
