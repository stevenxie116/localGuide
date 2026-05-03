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

describe('AdminAdCategoriesService', () => {
  it('forwards ad-category CRUD operations to evaluation-service', async () => {
    process.env.EVALUATION_SERVICE_URL = 'http://evaluation.local';
    process.env.INTERNAL_TOKEN = 'internal-token';
    request
      .mockResolvedValueOnce({
        status: 200,
        data: { data: { categories: [{ categoryId: 'ad_1001' }] } },
      })
      .mockResolvedValueOnce({
        status: 200,
        data: { data: { categoryId: 'ad_1001' } },
      })
      .mockResolvedValueOnce({
        status: 200,
        data: { data: { categoryId: 'ad_1001', visible: false } },
      })
      .mockResolvedValueOnce({
        status: 200,
        data: { data: { deleted: true } },
      });

    const { AdminAdCategoriesService } = await import('./admin-ad-categories.service');
    const service = new AdminAdCategoriesService();
    const user = { role: 'admin', userId: 'admin_1' } as AuthUser;

    await service.list({ categoryName: '商家' }, user);
    await service.create(
      {
        categoryName: '商家',
        positionName: '商家顶部轮播',
        visible: true,
      },
      user,
    );
    await service.update('ad_1001', { visible: false }, user);
    await service.delete('ad_1001', user);

    expect(request).toHaveBeenNthCalledWith(
      1,
      expect.objectContaining({
        method: 'GET',
        url: 'http://evaluation.local/admin/ads/categories',
        params: { categoryName: '商家' },
      }),
    );
    expect(request).toHaveBeenNthCalledWith(
      2,
      expect.objectContaining({
        method: 'POST',
        url: 'http://evaluation.local/admin/ads/categories',
      }),
    );
    expect(request).toHaveBeenNthCalledWith(
      3,
      expect.objectContaining({
        method: 'PATCH',
        url: 'http://evaluation.local/admin/ads/categories/ad_1001',
      }),
    );
    expect(request).toHaveBeenNthCalledWith(
      4,
      expect.objectContaining({
        method: 'DELETE',
        url: 'http://evaluation.local/admin/ads/categories/ad_1001',
      }),
    );
  });
});
