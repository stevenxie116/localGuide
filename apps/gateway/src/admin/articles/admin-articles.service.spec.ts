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

describe('AdminArticlesService', () => {
  it('forwards article CRUD operations to evaluation-service', async () => {
    process.env.EVALUATION_SERVICE_URL = 'http://evaluation.local';
    process.env.INTERNAL_TOKEN = 'internal-token';
    request
      .mockResolvedValueOnce({
        status: 200,
        data: { data: { articles: [{ articleId: 'ar_1001' }] } },
      })
      .mockResolvedValueOnce({
        status: 200,
        data: { data: { articleId: 'ar_1001' } },
      })
      .mockResolvedValueOnce({
        status: 200,
        data: { data: { articleId: 'ar_1001' } },
      })
      .mockResolvedValueOnce({
        status: 200,
        data: { data: { articleId: 'ar_1001', visible: false } },
      })
      .mockResolvedValueOnce({
        status: 200,
        data: { data: { deleted: true } },
      });

    const { AdminArticlesService } = await import('./admin-articles.service');
    const service = new AdminArticlesService();
    const user = { role: 'admin', userId: 'admin_1' } as AuthUser;

    await service.list({ title: '联系', categoryName: '帮助中心', visible: 'true' }, user);
    await service.detail('ar_1001', user);
    await service.create(
      {
        title: '联系客服',
        categoryName: '帮助中心',
        introduction: '联系客服介绍',
        summary: '联系客服摘要',
        coverUrl: 'https://example.com/cover.jpg',
        author: '游标科技',
        sort: 0,
        initialViewCount: 0,
        visible: true,
        content: '文章内容',
      },
      user,
    );
    await service.update('ar_1001', { visible: false }, user);
    await service.delete('ar_1001', user);

    expect(request).toHaveBeenNthCalledWith(
      1,
      expect.objectContaining({
        method: 'GET',
        url: 'http://evaluation.local/admin/notifications/articles',
        params: { title: '联系', categoryName: '帮助中心', visible: 'true' },
      }),
    );
    expect(request).toHaveBeenNthCalledWith(
      2,
      expect.objectContaining({
        method: 'GET',
        url: 'http://evaluation.local/admin/notifications/articles/ar_1001',
      }),
    );
    expect(request).toHaveBeenNthCalledWith(
      3,
      expect.objectContaining({
        method: 'POST',
        url: 'http://evaluation.local/admin/notifications/articles',
      }),
    );
    expect(request).toHaveBeenNthCalledWith(
      4,
      expect.objectContaining({
        method: 'PATCH',
        url: 'http://evaluation.local/admin/notifications/articles/ar_1001',
      }),
    );
    expect(request).toHaveBeenNthCalledWith(
      5,
      expect.objectContaining({
        method: 'DELETE',
        url: 'http://evaluation.local/admin/notifications/articles/ar_1001',
      }),
    );
  });
});
