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

describe('AdminAdBannersService', () => {
  it('forwards ad-banner CRUD operations to evaluation-service', async () => {
    process.env.EVALUATION_SERVICE_URL = 'http://evaluation.local';
    process.env.INTERNAL_TOKEN = 'internal-token';
    request
      .mockResolvedValueOnce({
        status: 200,
        data: { data: { banners: [{ bannerId: 'bn_1001' }] } },
      })
      .mockResolvedValueOnce({
        status: 200,
        data: { data: { bannerId: 'bn_1001' } },
      })
      .mockResolvedValueOnce({
        status: 200,
        data: { data: { bannerId: 'bn_1001', visible: false } },
      })
      .mockResolvedValueOnce({
        status: 200,
        data: { data: { deleted: true } },
      });

    const { AdminAdBannersService } = await import('./admin-ad-banners.service');
    const service = new AdminAdBannersService();
    const user = { role: 'admin', userId: 'admin_1' } as AuthUser;

    await service.list({ title: '首页' }, user);
    await service.create(
      {
        title: '约搭顶部轮播',
        imageUrl: 'https://example.com/banner.jpg',
        visible: true,
        adType: 'internal_page',
        categoryId: 'ad_1001',
        categoryName: '约搭顶部轮播',
        boundTopicName: '主题2',
        jumpUrl: '/topic/2',
      },
      user,
    );
    await service.update('bn_1001', { visible: false }, user);
    await service.delete('bn_1001', user);

    expect(request).toHaveBeenNthCalledWith(
      1,
      expect.objectContaining({
        method: 'GET',
        url: 'http://evaluation.local/admin/ads/banners',
        params: { title: '首页' },
      }),
    );
    expect(request).toHaveBeenNthCalledWith(
      2,
      expect.objectContaining({
        method: 'POST',
        url: 'http://evaluation.local/admin/ads/banners',
      }),
    );
    expect(request).toHaveBeenNthCalledWith(
      3,
      expect.objectContaining({
        method: 'PATCH',
        url: 'http://evaluation.local/admin/ads/banners/bn_1001',
      }),
    );
    expect(request).toHaveBeenNthCalledWith(
      4,
      expect.objectContaining({
        method: 'DELETE',
        url: 'http://evaluation.local/admin/ads/banners/bn_1001',
      }),
    );
  });
});
