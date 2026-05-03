import { beforeEach, describe, expect, it, vi } from 'vitest';

const get = vi.fn();
const remove = vi.fn();

vi.mock('./http', () => ({
  http: {
    delete: remove,
    get,
  },
}));

describe('distributor ledger api', () => {
  beforeEach(() => {
    get.mockReset();
    remove.mockReset();
  });

  it('fetches distributor ledger records from the finance admin endpoint', async () => {
    get.mockResolvedValue({
      data: {
        data: {
          records: [{ ledgerRecordId: 'dl_1001' }],
          statusTabs: [
            { status: '', label: '全部', count: 1 },
            { status: 'income', label: '收入', count: 1 },
            { status: 'expense', label: '支出', count: 0 },
          ],
          summary: {
            netIncome: 57.02,
            recordCount: 1,
            totalExpense: 0,
            totalIncome: 57.02,
          },
        },
      },
    });

    const { fetchDistributorLedger } = await import('./distributor-ledger');
    const result = await fetchDistributorLedger({
      createdFrom: '2026-04-01 00:00:00',
      createdTo: '2026-04-30 23:59:59',
      direction: 'income',
      distributorId: 'ds_1001',
    });

    expect(get).toHaveBeenCalledWith('/admin/finance/distributor-ledger', {
      params: {
        createdFrom: '2026-04-01 00:00:00',
        createdTo: '2026-04-30 23:59:59',
        direction: 'income',
        distributorId: 'ds_1001',
      },
    });
    expect(result.records[0]?.ledgerRecordId).toBe('dl_1001');
    expect(result.summary.netIncome).toBe(57.02);
  });

  it('deletes distributor ledger records by id', async () => {
    remove.mockResolvedValue({ data: { data: { deleted: true } } });

    const { deleteDistributorLedgerRecord } = await import('./distributor-ledger');
    const result = await deleteDistributorLedgerRecord('dl_1001');

    expect(remove).toHaveBeenCalledWith('/admin/finance/distributor-ledger/dl_1001');
    expect(result.deleted).toBe(true);
  });
});
