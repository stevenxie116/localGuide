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

describe('AdminRechargeRecordsService', () => {
  it('forwards recharge-record queries to evaluation-service', async () => {
    process.env.EVALUATION_SERVICE_URL = 'http://evaluation.local';
    process.env.INTERNAL_TOKEN = 'internal-token';
    request.mockResolvedValue({
      status: 200,
      data: { data: [{ rechargeRecordId: 'rcd_1001' }] },
    });

    const { AdminRechargeRecordsService } = await import('./admin-recharge-records.service');
    const service = new AdminRechargeRecordsService();
    const user = { role: 'admin', userId: 'admin_1' } as AuthUser;

    await service.list(
      {
        paymentMethod: 'wechat',
        paymentStatus: 'unpaid',
        rechargeNo: '20260416',
        submittedFrom: '2026-04-01 00:00:00',
        submittedTo: '2026-04-30 23:59:59',
        userKeyword: '陆子野',
      },
      user,
    );

    expect(request).toHaveBeenCalledWith(
      expect.objectContaining({
        method: 'GET',
        url: 'http://evaluation.local/admin/finance/recharge-records',
        params: {
          paymentMethod: 'wechat',
          paymentStatus: 'unpaid',
          rechargeNo: '20260416',
          submittedFrom: '2026-04-01 00:00:00',
          submittedTo: '2026-04-30 23:59:59',
          userKeyword: '陆子野',
        },
      }),
    );
  });
});
