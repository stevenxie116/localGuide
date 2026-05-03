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

describe('AdminBrowsingRecordsService', () => {
  it('forwards list and delete operations to evaluation-service', async () => {
    process.env.EVALUATION_SERVICE_URL = 'http://evaluation.local';
    process.env.INTERNAL_TOKEN = 'internal-token';
    request
      .mockResolvedValueOnce({
        status: 200,
        data: { data: [{ browseRecordId: 'br_1001' }] },
      })
      .mockResolvedValueOnce({
        status: 200,
        data: { data: { deleted: true } },
      });

    const { AdminBrowsingRecordsService } = await import('./admin-browsing-records.service');
    const service = new AdminBrowsingRecordsService();
    const user = { role: 'admin', userId: 'admin_1' } as AuthUser;

    await service.list({ userKeyword: 'luminous' }, user);
    await service.delete('br_1001', user);

    expect(request).toHaveBeenNthCalledWith(
      1,
      expect.objectContaining({
        method: 'GET',
        url: 'http://evaluation.local/admin/dynamics/browsing-records',
        params: { userKeyword: 'luminous' },
      }),
    );
    expect(request).toHaveBeenNthCalledWith(
      2,
      expect.objectContaining({
        method: 'DELETE',
        url: 'http://evaluation.local/admin/dynamics/browsing-records/br_1001',
      }),
    );
  });
});
