import { AuthUser } from '@helpplay/auth';
import { describe, expect, it, jest } from '@jest/globals';

const request = jest.fn<
  () => Promise<{
    status: number;
    data: {
      data: Array<{ rewardRecordId: string }>;
    };
  }>
>();

jest.mock('axios', () => ({
  __esModule: true,
  default: {
    request,
  },
}));

describe('AdminRewardRecordsService', () => {
  it('forwards admin reward-record queries to evaluation-service', async () => {
    process.env.EVALUATION_SERVICE_URL = 'http://evaluation.local';
    process.env.INTERNAL_TOKEN = 'internal-token';
    request.mockResolvedValue({
      status: 200,
      data: {
        data: [{ rewardRecordId: 'rr_1001' }],
      },
    });

    const { AdminRewardRecordsService } = await import('./admin-reward-records.service');
    const service = new AdminRewardRecordsService();
    const user = { role: 'admin', userId: 'admin_1' } as AuthUser;

    const result = await service.list(
      {
        escortKeyword: '田',
        rewardedFrom: '2025-01-13 00:00:00',
        rewardedTo: '2025-01-13 23:59:59',
        sourceOrderNo: '20250113',
        userKeyword: 'YOLO',
      },
      user,
    );

    expect(request).toHaveBeenCalledWith(
      expect.objectContaining({
        method: 'GET',
        url: 'http://evaluation.local/admin/reward-records',
        params: {
          escortKeyword: '田',
          rewardedFrom: '2025-01-13 00:00:00',
          rewardedTo: '2025-01-13 23:59:59',
          sourceOrderNo: '20250113',
          userKeyword: 'YOLO',
        },
        headers: expect.objectContaining({
          'x-internal-token': 'internal-token',
          'x-user-id': 'admin_1',
          'x-user-role': 'admin',
        }),
      }),
    );
    expect(result).toEqual([{ rewardRecordId: 'rr_1001' }]);
  });
});
