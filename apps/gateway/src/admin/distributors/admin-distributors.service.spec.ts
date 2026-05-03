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

describe('AdminDistributorsService', () => {
  it('forwards list/detail/write operations to evaluation-service', async () => {
    process.env.EVALUATION_SERVICE_URL = 'http://evaluation.local';
    process.env.INTERNAL_TOKEN = 'internal-token';
    request
      .mockResolvedValueOnce({ status: 200, data: { data: [{ distributorId: 'ds_1001' }] } })
      .mockResolvedValueOnce({ status: 200, data: { data: { distributorId: 'ds_1001' } } })
      .mockResolvedValueOnce({ status: 200, data: { data: { distributorId: 'ds_new' } } })
      .mockResolvedValueOnce({ status: 200, data: { data: { distributorId: 'ds_1001' } } })
      .mockResolvedValueOnce({
        status: 200,
        data: { data: { distributorId: 'ds_1001', disabled: true } },
      })
      .mockResolvedValueOnce({ status: 200, data: { data: { deleted: true } } });

    const { AdminDistributorsService } = await import('./admin-distributors.service');
    const service = new AdminDistributorsService();
    const user = { role: 'admin', userId: 'admin_1' } as AuthUser;

    await service.list({ keyword: '任佳田' }, user);
    await service.detail('ds_1001', user);
    await service.create({ displayName: '任佳田' }, user);
    await service.update('ds_1001', { displayName: '齐铭泽' }, user);
    await service.toggleStatus('ds_1001', { disabled: true }, user);
    await service.delete('ds_1001', user);

    expect(request).toHaveBeenNthCalledWith(
      1,
      expect.objectContaining({ method: 'GET', url: 'http://evaluation.local/admin/distributors' }),
    );
    expect(request).toHaveBeenNthCalledWith(
      2,
      expect.objectContaining({
        method: 'GET',
        url: 'http://evaluation.local/admin/distributors/ds_1001',
      }),
    );
    expect(request).toHaveBeenNthCalledWith(
      3,
      expect.objectContaining({
        method: 'POST',
        url: 'http://evaluation.local/admin/distributors',
      }),
    );
    expect(request).toHaveBeenNthCalledWith(
      4,
      expect.objectContaining({
        method: 'PATCH',
        url: 'http://evaluation.local/admin/distributors/ds_1001',
      }),
    );
    expect(request).toHaveBeenNthCalledWith(
      5,
      expect.objectContaining({
        method: 'PATCH',
        url: 'http://evaluation.local/admin/distributors/ds_1001/status',
      }),
    );
    expect(request).toHaveBeenNthCalledWith(
      6,
      expect.objectContaining({
        method: 'DELETE',
        url: 'http://evaluation.local/admin/distributors/ds_1001',
      }),
    );
  });
});
