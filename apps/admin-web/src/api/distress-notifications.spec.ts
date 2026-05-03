import { beforeEach, describe, expect, it, vi } from 'vitest';

const get = vi.fn();
const patch = vi.fn();

vi.mock('./http', () => ({
  http: {
    get,
    patch,
  },
}));

describe('distress notifications api', () => {
  beforeEach(() => {
    get.mockReset();
    patch.mockReset();
  });

  it('fetches distress notifications from the notifications admin endpoint', async () => {
    get.mockResolvedValue({
      data: {
        data: {
          records: [{ notificationId: 'dn_1001' }],
          statusTabs: [
            { status: 'unread', label: '未读', count: 1 },
            { status: 'read', label: '已读', count: 0 },
          ],
        },
      },
    });

    const { fetchDistressNotifications } = await import('./distress-notifications');
    const result = await fetchDistressNotifications({ readStatus: 'unread' });

    expect(get).toHaveBeenCalledWith('/admin/notifications/distress-alerts', {
      params: { readStatus: 'unread' },
    });
    expect(result.records[0]?.notificationId).toBe('dn_1001');
  });

  it('marks distress notifications as read', async () => {
    patch.mockResolvedValue({ data: { data: { notificationId: 'dn_1001', readStatus: 'read' } } });

    const { markDistressNotificationRead } = await import('./distress-notifications');
    const result = await markDistressNotificationRead('dn_1001');

    expect(patch).toHaveBeenCalledWith('/admin/notifications/distress-alerts/dn_1001/read');
    expect(result.readStatus).toBe('read');
  });
});
