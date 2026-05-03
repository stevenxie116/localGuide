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

describe('AdminSystemNoticesService', () => {
  it('forwards system-notice CRUD operations to evaluation-service', async () => {
    process.env.EVALUATION_SERVICE_URL = 'http://evaluation.local';
    process.env.INTERNAL_TOKEN = 'internal-token';
    request
      .mockResolvedValueOnce({
        status: 200,
        data: { data: { notices: [{ noticeId: 'sn_1001' }] } },
      })
      .mockResolvedValueOnce({
        status: 200,
        data: { data: { noticeId: 'sn_1001' } },
      })
      .mockResolvedValueOnce({
        status: 200,
        data: { data: { noticeId: 'sn_1001', visible: false } },
      })
      .mockResolvedValueOnce({
        status: 200,
        data: { data: { deleted: true } },
      });

    const { AdminSystemNoticesService } = await import('./admin-system-notices.service');
    const service = new AdminSystemNoticesService();
    const user = { role: 'admin', userId: 'admin_1' } as AuthUser;

    await service.list({ title: '通知' }, user);
    await service.create(
      {
        title: '系统通知',
        imageUrl: 'https://example.com/notice.jpg',
        jumpUrl: '/notice/1',
        visible: true,
        startAt: '2026-04-29 08:00:00',
        endAt: '2026-04-30 08:00:00',
      },
      user,
    );
    await service.update('sn_1001', { visible: false }, user);
    await service.delete('sn_1001', user);

    expect(request).toHaveBeenNthCalledWith(
      1,
      expect.objectContaining({
        method: 'GET',
        url: 'http://evaluation.local/admin/ads/system-notices',
        params: { title: '通知' },
      }),
    );
    expect(request).toHaveBeenNthCalledWith(
      2,
      expect.objectContaining({
        method: 'POST',
        url: 'http://evaluation.local/admin/ads/system-notices',
      }),
    );
    expect(request).toHaveBeenNthCalledWith(
      3,
      expect.objectContaining({
        method: 'PATCH',
        url: 'http://evaluation.local/admin/ads/system-notices/sn_1001',
      }),
    );
    expect(request).toHaveBeenNthCalledWith(
      4,
      expect.objectContaining({
        method: 'DELETE',
        url: 'http://evaluation.local/admin/ads/system-notices/sn_1001',
      }),
    );
  });
});
