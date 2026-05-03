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

describe('AdminRefundRecordsService', () => {
  it('forwards refund-record queries to evaluation-service', async () => {
    process.env.EVALUATION_SERVICE_URL = 'http://evaluation.local';
    process.env.INTERNAL_TOKEN = 'internal-token';
    request.mockResolvedValue({
      status: 200,
      data: { data: { records: [{ refundRecordId: 'rfd_1001' }], statusTabs: [], summary: {} } },
    });

    const { AdminRefundRecordsService } = await import('./admin-refund-records.service');
    const service = new AdminRefundRecordsService();
    const user = { role: 'admin', userId: 'admin_1' } as AuthUser;

    await service.list(
      {
        orderType: 'service_order',
        recordedFrom: '2024-01-01 00:00:00',
        recordedTo: '2024-12-31 23:59:59',
        refundNo: '20241231',
        refundStatus: 'success',
        sourceOrderNo: '20241231',
        userKeyword: 'KTV娱乐设备小董',
      },
      user,
    );

    expect(request).toHaveBeenCalledWith(
      expect.objectContaining({
        method: 'GET',
        url: 'http://evaluation.local/admin/finance/refund-records',
        params: {
          orderType: 'service_order',
          recordedFrom: '2024-01-01 00:00:00',
          recordedTo: '2024-12-31 23:59:59',
          refundNo: '20241231',
          refundStatus: 'success',
          sourceOrderNo: '20241231',
          userKeyword: 'KTV娱乐设备小董',
        },
      }),
    );
  });
});
