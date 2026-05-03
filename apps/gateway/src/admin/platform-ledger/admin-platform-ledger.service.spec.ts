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

describe('AdminPlatformLedgerService', () => {
  it('forwards platform-ledger queries to evaluation-service', async () => {
    process.env.EVALUATION_SERVICE_URL = 'http://evaluation.local';
    process.env.INTERNAL_TOKEN = 'internal-token';
    request.mockResolvedValue({
      status: 200,
      data: { data: { records: [{ ledgerRecordId: 'pl_1001' }], summary: {} } },
    });

    const { AdminPlatformLedgerService } = await import('./admin-platform-ledger.service');
    const service = new AdminPlatformLedgerService();
    const user = { role: 'admin', userId: 'admin_1' } as AuthUser;

    await service.list(
      {
        direction: 'income',
        orderNo: '20260427',
        recordedFrom: '2026-04-01 00:00:00',
        recordedTo: '2026-04-30 23:59:59',
        role: 'user',
      },
      user,
    );

    expect(request).toHaveBeenCalledWith(
      expect.objectContaining({
        method: 'GET',
        url: 'http://evaluation.local/admin/finance/platform-ledger',
        params: {
          direction: 'income',
          orderNo: '20260427',
          recordedFrom: '2026-04-01 00:00:00',
          recordedTo: '2026-04-30 23:59:59',
          role: 'user',
        },
      }),
    );
  });
});
