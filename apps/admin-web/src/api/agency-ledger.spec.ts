import { beforeEach, describe, expect, it, vi } from 'vitest';

const get = vi.fn();
const remove = vi.fn();

vi.mock('./http', () => ({
  http: {
    delete: remove,
    get,
  },
}));

describe('agency ledger api', () => {
  beforeEach(() => {
    get.mockReset();
    remove.mockReset();
  });

  it('fetches agency ledger records from the finance admin endpoint', async () => {
    get.mockResolvedValue({
      data: {
        data: {
          records: [{ ledgerRecordId: 'al_1001' }],
          statusTabs: [
            { status: '', label: '全部', count: 1 },
            { status: 'income', label: '收入', count: 1 },
            { status: 'expense', label: '支出', count: 0 },
          ],
          summary: {
            netIncome: 150.34,
            recordCount: 1,
            totalExpense: 0,
            totalIncome: 150.34,
          },
        },
      },
    });

    const { fetchAgencyLedger } = await import('./agency-ledger');
    const result = await fetchAgencyLedger({
      agencyId: 'ag_1001',
      createdFrom: '2026-04-01 00:00:00',
      createdTo: '2026-04-30 23:59:59',
      direction: 'income',
    });

    expect(get).toHaveBeenCalledWith('/admin/finance/agency-ledger', {
      params: {
        agencyId: 'ag_1001',
        createdFrom: '2026-04-01 00:00:00',
        createdTo: '2026-04-30 23:59:59',
        direction: 'income',
      },
    });
    expect(result.records[0]?.ledgerRecordId).toBe('al_1001');
    expect(result.summary.netIncome).toBe(150.34);
  });

  it('deletes agency ledger records by id', async () => {
    remove.mockResolvedValue({ data: { data: { deleted: true } } });

    const { deleteAgencyLedgerRecord } = await import('./agency-ledger');
    const result = await deleteAgencyLedgerRecord('al_1001');

    expect(remove).toHaveBeenCalledWith('/admin/finance/agency-ledger/al_1001');
    expect(result.deleted).toBe(true);
  });
});
