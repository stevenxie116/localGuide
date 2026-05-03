import { AuthUser } from '@helpplay/auth';
import { describe, expect, it, jest } from '@jest/globals';

const request = jest.fn<
  () => Promise<{
    status: number;
    data: {
      data: unknown;
    };
  }>
>();

jest.mock('axios', () => ({
  __esModule: true,
  default: {
    request,
  },
}));

describe('AdminDistributorLedgerService', () => {
  it('forwards list and delete operations to evaluation-service', async () => {
    process.env.EVALUATION_SERVICE_URL = 'http://evaluation.local';
    process.env.INTERNAL_TOKEN = 'internal-token';
    request
      .mockResolvedValueOnce({
        status: 200,
        data: { data: { records: [{ ledgerRecordId: 'dl_1001' }], statusTabs: [], summary: {} } },
      })
      .mockResolvedValueOnce({
        status: 200,
        data: { data: { deleted: true } },
      });

    const { AdminDistributorLedgerService } = await import('./admin-distributor-ledger.service');
    const service = new AdminDistributorLedgerService();
    const user = { role: 'admin', userId: 'admin_1' } as AuthUser;

    await service.list(
      {
        createdFrom: '2026-04-01 00:00:00',
        createdTo: '2026-04-30 23:59:59',
        direction: 'income',
        distributorId: 'ds_1001',
      },
      user,
    );
    await service.delete('dl_1001', user);

    expect(request).toHaveBeenNthCalledWith(
      1,
      expect.objectContaining({
        method: 'GET',
        url: 'http://evaluation.local/admin/finance/distributor-ledger',
        params: {
          createdFrom: '2026-04-01 00:00:00',
          createdTo: '2026-04-30 23:59:59',
          direction: 'income',
          distributorId: 'ds_1001',
        },
      }),
    );
    expect(request).toHaveBeenNthCalledWith(
      2,
      expect.objectContaining({
        method: 'DELETE',
        url: 'http://evaluation.local/admin/finance/distributor-ledger/dl_1001',
      }),
    );
  });
});
