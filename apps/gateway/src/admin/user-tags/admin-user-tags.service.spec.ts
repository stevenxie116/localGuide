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

describe('AdminUserTagsService', () => {
  it('forwards user-tag CRUD operations to evaluation-service', async () => {
    process.env.EVALUATION_SERVICE_URL = 'http://evaluation.local';
    process.env.INTERNAL_TOKEN = 'internal-token';
    request
      .mockResolvedValueOnce({
        status: 200,
        data: { data: { tags: [{ tagId: 'ut_1', tagName: '高消费' }] } },
      })
      .mockResolvedValueOnce({
        status: 200,
        data: { data: { tagId: 'ut_2', tagName: '不良用户' } },
      })
      .mockResolvedValueOnce({
        status: 200,
        data: { data: { tagId: 'ut_2', tagScore: 6 } },
      })
      .mockResolvedValueOnce({
        status: 200,
        data: { data: { deleted: true } },
      });

    const { AdminUserTagsService } = await import('./admin-user-tags.service');
    const service = new AdminUserTagsService();
    const user = { role: 'admin', userId: 'admin_1' } as AuthUser;

    await service.list({ tagName: '高' }, user);
    await service.create({ tagName: '不良用户', description: '需重点关注', tagScore: 5 }, user);
    await service.update('ut_2', { tagScore: 6 }, user);
    await service.delete('ut_2', user);

    expect(request).toHaveBeenNthCalledWith(
      1,
      expect.objectContaining({
        method: 'GET',
        url: 'http://evaluation.local/admin/user-tags',
        params: { tagName: '高' },
      }),
    );
    expect(request).toHaveBeenNthCalledWith(
      2,
      expect.objectContaining({
        method: 'POST',
        url: 'http://evaluation.local/admin/user-tags',
      }),
    );
    expect(request).toHaveBeenNthCalledWith(
      3,
      expect.objectContaining({
        method: 'PATCH',
        url: 'http://evaluation.local/admin/user-tags/ut_2',
      }),
    );
    expect(request).toHaveBeenNthCalledWith(
      4,
      expect.objectContaining({
        method: 'DELETE',
        url: 'http://evaluation.local/admin/user-tags/ut_2',
      }),
    );
  });
});
