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

describe('AdminActivityCategoriesService', () => {
  it('forwards activity-category CRUD operations to evaluation-service', async () => {
    process.env.EVALUATION_SERVICE_URL = 'http://evaluation.local';
    process.env.INTERNAL_TOKEN = 'internal-token';
    request
      .mockResolvedValueOnce({
        status: 200,
        data: { data: { categories: [{ categoryId: 'act_1001' }] } },
      })
      .mockResolvedValueOnce({
        status: 200,
        data: { data: { categoryId: 'act_1001' } },
      })
      .mockResolvedValueOnce({
        status: 200,
        data: { data: { categoryId: 'act_1001', visible: false } },
      })
      .mockResolvedValueOnce({
        status: 200,
        data: { data: { deleted: true } },
      });

    const { AdminActivityCategoriesService } = await import('./admin-activity-categories.service');
    const service = new AdminActivityCategoriesService();
    const user = { role: 'admin', userId: 'admin_1' } as AuthUser;

    await service.list({ categoryName: '钓鱼搭子', subtitle: '一起去钓鱼', visible: 'true' }, user);
    await service.create(
      {
        categoryName: '钓鱼搭子',
        subtitle: '一起去钓鱼',
        sort: 2,
        visible: true,
      },
      user,
    );
    await service.update('act_1001', { visible: false }, user);
    await service.delete('act_1001', user);

    expect(request).toHaveBeenNthCalledWith(
      1,
      expect.objectContaining({
        method: 'GET',
        url: 'http://evaluation.local/admin/activities/categories',
        params: {
          categoryName: '钓鱼搭子',
          subtitle: '一起去钓鱼',
          visible: 'true',
        },
      }),
    );
    expect(request).toHaveBeenNthCalledWith(
      2,
      expect.objectContaining({
        method: 'POST',
        url: 'http://evaluation.local/admin/activities/categories',
      }),
    );
    expect(request).toHaveBeenNthCalledWith(
      3,
      expect.objectContaining({
        method: 'PATCH',
        url: 'http://evaluation.local/admin/activities/categories/act_1001',
      }),
    );
    expect(request).toHaveBeenNthCalledWith(
      4,
      expect.objectContaining({
        method: 'DELETE',
        url: 'http://evaluation.local/admin/activities/categories/act_1001',
      }),
    );
  });
});
