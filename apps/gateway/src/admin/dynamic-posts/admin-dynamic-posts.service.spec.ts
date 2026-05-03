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

describe('AdminDynamicPostsService', () => {
  it('forwards list and write operations to evaluation-service', async () => {
    process.env.EVALUATION_SERVICE_URL = 'http://evaluation.local';
    process.env.INTERNAL_TOKEN = 'internal-token';
    request
      .mockResolvedValueOnce({
        status: 200,
        data: { data: { posts: [{ postId: 'dp_1001' }], statusTabs: [] } },
      })
      .mockResolvedValueOnce({
        status: 200,
        data: { data: { postId: 'dp_virtual' } },
      })
      .mockResolvedValueOnce({
        status: 200,
        data: { data: { postId: 'dp_1001', auditStatus: 'approved' } },
      })
      .mockResolvedValueOnce({
        status: 200,
        data: { data: { postId: 'dp_1001', recommended: true } },
      })
      .mockResolvedValueOnce({
        status: 200,
        data: { data: { deleted: true } },
      });

    const { AdminDynamicPostsService } = await import('./admin-dynamic-posts.service');
    const service = new AdminDynamicPostsService();
    const user = { role: 'admin', userId: 'admin_1' } as AuthUser;

    await service.overview(
      { auditStatus: 'pending', dataType: 'live', dynamicType: 'video' },
      user,
    );
    await service.createVirtual({ content: 'welcome' }, user);
    await service.audit('dp_1001', { auditStatus: 'approved' }, user);
    await service.toggleRecommend('dp_1001', { recommended: true }, user);
    await service.delete('dp_1001', user);

    expect(request).toHaveBeenNthCalledWith(
      1,
      expect.objectContaining({
        method: 'GET',
        url: 'http://evaluation.local/admin/dynamics/posts',
        params: { auditStatus: 'pending', dataType: 'live', dynamicType: 'video' },
      }),
    );
    expect(request).toHaveBeenNthCalledWith(
      2,
      expect.objectContaining({
        method: 'POST',
        url: 'http://evaluation.local/admin/dynamics/posts/virtual',
        data: { content: 'welcome' },
      }),
    );
    expect(request).toHaveBeenNthCalledWith(
      3,
      expect.objectContaining({
        method: 'PATCH',
        url: 'http://evaluation.local/admin/dynamics/posts/dp_1001/audit',
      }),
    );
    expect(request).toHaveBeenNthCalledWith(
      4,
      expect.objectContaining({
        method: 'PATCH',
        url: 'http://evaluation.local/admin/dynamics/posts/dp_1001/recommend',
      }),
    );
    expect(request).toHaveBeenNthCalledWith(
      5,
      expect.objectContaining({
        method: 'DELETE',
        url: 'http://evaluation.local/admin/dynamics/posts/dp_1001',
      }),
    );
  });
});
