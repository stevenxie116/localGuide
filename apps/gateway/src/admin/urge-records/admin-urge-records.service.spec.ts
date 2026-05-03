import { AuthUser } from '@helpplay/auth';
import { describe, expect, it, jest } from '@jest/globals';

const request = jest.fn<
  () => Promise<{
    status: number;
    data: {
      data: Array<{ urgeRecordId: string }>;
    };
  }>
>();

jest.mock('axios', () => ({
  __esModule: true,
  default: {
    request,
  },
}));

describe('AdminUrgeRecordsService', () => {
  it('forwards admin urge-record queries to evaluation-service', async () => {
    process.env.EVALUATION_SERVICE_URL = 'http://evaluation.local';
    process.env.INTERNAL_TOKEN = 'internal-token';
    request.mockResolvedValue({
      status: 200,
      data: {
        data: [{ urgeRecordId: 'ur_1001' }],
      },
    });

    const { AdminUrgeRecordsService } = await import('./admin-urge-records.service');
    const service = new AdminUrgeRecordsService();
    const user = { role: 'admin', userId: 'admin_1' } as AuthUser;

    const result = await service.list({ orderNo: '20250409' }, user);

    expect(request).toHaveBeenCalledWith(
      expect.objectContaining({
        method: 'GET',
        url: 'http://evaluation.local/admin/urge-records',
        params: { orderNo: '20250409' },
        headers: expect.objectContaining({
          'x-internal-token': 'internal-token',
          'x-user-id': 'admin_1',
          'x-user-role': 'admin',
        }),
      }),
    );
    expect(result).toEqual([{ urgeRecordId: 'ur_1001' }]);
  });
});
