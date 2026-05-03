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

describe('AdminEscortLedgerService', () => {
  it('forwards escort-ledger queries to evaluation-service', async () => {
    process.env.EVALUATION_SERVICE_URL = 'http://evaluation.local';
    process.env.INTERNAL_TOKEN = 'internal-token';
    request.mockResolvedValue({
      status: 200,
      data: { data: { records: [{ ledgerRecordId: 'el_1001' }], statusTabs: [], summary: {} } },
    });

    const { AdminEscortLedgerService } = await import('./admin-escort-ledger.service');
    const service = new AdminEscortLedgerService();
    const user = { role: 'admin', userId: 'admin_1' } as AuthUser;

    await service.list(
      {
        changeType: 'commission',
        direction: 'income',
        escortKeyword: '小鹿',
        recordedFrom: '2026-04-01 00:00:00',
        recordedTo: '2026-04-30 23:59:59',
        sourceOrderNo: 'SO202604290001',
      },
      user,
    );

    expect(request).toHaveBeenCalledWith(
      expect.objectContaining({
        method: 'GET',
        url: 'http://evaluation.local/admin/finance/escort-ledger',
        params: {
          changeType: 'commission',
          direction: 'income',
          escortKeyword: '小鹿',
          recordedFrom: '2026-04-01 00:00:00',
          recordedTo: '2026-04-30 23:59:59',
          sourceOrderNo: 'SO202604290001',
        },
      }),
    );
  });
});
