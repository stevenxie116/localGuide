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

describe('AdminAgenciesService', () => {
  it('forwards list, detail, create, update, status, and delete operations to evaluation-service', async () => {
    process.env.EVALUATION_SERVICE_URL = 'http://evaluation.local';
    process.env.INTERNAL_TOKEN = 'internal-token';
    request
      .mockResolvedValueOnce({ status: 200, data: { data: [{ agencyId: 'ag_1001' }] } })
      .mockResolvedValueOnce({ status: 200, data: { data: { agencyId: 'ag_1001' } } })
      .mockResolvedValueOnce({ status: 200, data: { data: { agencyId: 'ag_new' } } })
      .mockResolvedValueOnce({ status: 200, data: { data: { agencyId: 'ag_1001' } } })
      .mockResolvedValueOnce({
        status: 200,
        data: { data: { agencyId: 'ag_1001', disabled: true } },
      })
      .mockResolvedValueOnce({ status: 200, data: { data: { deleted: true } } });

    const { AdminAgenciesService } = await import('./admin-agencies.service');
    const service = new AdminAgenciesService();
    const user = { role: 'admin', userId: 'admin_1' } as AuthUser;

    await service.list({ name: '张宇' }, user);
    await service.detail('ag_1001', user);
    await service.create({ name: '张宇' }, user);
    await service.update('ag_1001', { name: '田' }, user);
    await service.toggleStatus('ag_1001', { disabled: true }, user);
    await service.delete('ag_1001', user);

    expect(request).toHaveBeenNthCalledWith(
      1,
      expect.objectContaining({ method: 'GET', url: 'http://evaluation.local/admin/agencies' }),
    );
    expect(request).toHaveBeenNthCalledWith(
      2,
      expect.objectContaining({
        method: 'GET',
        url: 'http://evaluation.local/admin/agencies/ag_1001',
      }),
    );
    expect(request).toHaveBeenNthCalledWith(
      3,
      expect.objectContaining({ method: 'POST', url: 'http://evaluation.local/admin/agencies' }),
    );
    expect(request).toHaveBeenNthCalledWith(
      4,
      expect.objectContaining({
        method: 'PATCH',
        url: 'http://evaluation.local/admin/agencies/ag_1001',
      }),
    );
    expect(request).toHaveBeenNthCalledWith(
      5,
      expect.objectContaining({
        method: 'PATCH',
        url: 'http://evaluation.local/admin/agencies/ag_1001/status',
      }),
    );
    expect(request).toHaveBeenNthCalledWith(
      6,
      expect.objectContaining({
        method: 'DELETE',
        url: 'http://evaluation.local/admin/agencies/ag_1001',
      }),
    );
  });
});
