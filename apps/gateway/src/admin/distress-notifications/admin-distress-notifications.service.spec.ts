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

describe('AdminDistressNotificationsService', () => {
  it('forwards distress-notification list and mark-read operations to evaluation-service', async () => {
    process.env.EVALUATION_SERVICE_URL = 'http://evaluation.local';
    process.env.INTERNAL_TOKEN = 'internal-token';
    request
      .mockResolvedValueOnce({
        status: 200,
        data: { data: { records: [{ notificationId: 'dn_1001' }], statusTabs: [] } },
      })
      .mockResolvedValueOnce({
        status: 200,
        data: { data: { notificationId: 'dn_1001', readStatus: 'read' } },
      });

    const { AdminDistressNotificationsService } =
      await import('./admin-distress-notifications.service');
    const service = new AdminDistressNotificationsService();
    const user = { role: 'admin', userId: 'admin_1' } as AuthUser;

    await service.list({ readStatus: 'unread' }, user);
    await service.markRead('dn_1001', user);

    expect(request).toHaveBeenNthCalledWith(
      1,
      expect.objectContaining({
        method: 'GET',
        url: 'http://evaluation.local/admin/notifications/distress-alerts',
        params: { readStatus: 'unread' },
      }),
    );
    expect(request).toHaveBeenNthCalledWith(
      2,
      expect.objectContaining({
        method: 'PATCH',
        url: 'http://evaluation.local/admin/notifications/distress-alerts/dn_1001/read',
      }),
    );
  });
});
