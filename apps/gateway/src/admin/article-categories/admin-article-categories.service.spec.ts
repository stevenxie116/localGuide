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

describe('AdminArticleCategoriesService', () => {
  it('forwards article-category CRUD operations to evaluation-service', async () => {
    process.env.EVALUATION_SERVICE_URL = 'http://evaluation.local';
    process.env.INTERNAL_TOKEN = 'internal-token';
    request
      .mockResolvedValueOnce({
        status: 200,
        data: { data: { categories: [{ categoryId: 'ac_1001' }] } },
      })
      .mockResolvedValueOnce({
        status: 200,
        data: { data: { categoryId: 'ac_1001' } },
      })
      .mockResolvedValueOnce({
        status: 200,
        data: { data: { categoryId: 'ac_1001', visible: false } },
      })
      .mockResolvedValueOnce({
        status: 200,
        data: { data: { deleted: true } },
      });

    const { AdminArticleCategoriesService } = await import('./admin-article-categories.service');
    const service = new AdminArticleCategoriesService();
    const user = { role: 'admin', userId: 'admin_1' } as AuthUser;

    await service.list(user);
    await service.create(
      {
        categoryName: '帮助中心',
        visible: true,
        sort: 0,
      },
      user,
    );
    await service.update('ac_1001', { visible: false }, user);
    await service.delete('ac_1001', user);

    expect(request).toHaveBeenNthCalledWith(
      1,
      expect.objectContaining({
        method: 'GET',
        url: 'http://evaluation.local/admin/notifications/article-categories',
      }),
    );
    expect(request).toHaveBeenNthCalledWith(
      2,
      expect.objectContaining({
        method: 'POST',
        url: 'http://evaluation.local/admin/notifications/article-categories',
      }),
    );
    expect(request).toHaveBeenNthCalledWith(
      3,
      expect.objectContaining({
        method: 'PATCH',
        url: 'http://evaluation.local/admin/notifications/article-categories/ac_1001',
      }),
    );
    expect(request).toHaveBeenNthCalledWith(
      4,
      expect.objectContaining({
        method: 'DELETE',
        url: 'http://evaluation.local/admin/notifications/article-categories/ac_1001',
      }),
    );
  });
});
