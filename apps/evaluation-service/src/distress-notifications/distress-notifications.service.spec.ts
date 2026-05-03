import { describe, expect, it, jest } from '@jest/globals';

import type { DistressNotification } from './distress-notification.entity';
import type { DistressNotificationsRepository } from './distress-notifications.repository';
import { DistressNotificationsService } from './distress-notifications.service';

const baseNotification: DistressNotification = {
  notificationId: 'dn_1001',
  escort: {
    escortId: 'escort_1001',
    nickname: '杨女士',
    avatar: '',
    gender: 'female',
    age: 28,
    phone: '15200000751',
    realName: '杨女士',
  },
  locationText: '云南省昆明市呈贡区春融街',
  longitude: 102.824158,
  latitude: 24.884275,
  distressMessage: '达人正在发出求救，请及时处理',
  readStatus: 'unread',
  pushedAt: '2026-03-19 12:18:58',
  readAt: '',
  createdAt: '2026-03-19 12:18:58',
  updatedAt: '2026-03-19 12:18:58',
};

function createRepositoryMock(rows: DistressNotification[]) {
  return {
    findForAdmin: jest.fn<() => Promise<DistressNotification[]>>().mockResolvedValue(rows),
    markReadByNotificationId: jest
      .fn<() => Promise<DistressNotification | null>>()
      .mockResolvedValue({
        ...baseNotification,
        readAt: '2026-03-19 12:20:00',
        readStatus: 'read',
      }),
  } as unknown as jest.Mocked<DistressNotificationsRepository>;
}

describe('DistressNotificationsService', () => {
  it('returns distress notifications filtered by read status', async () => {
    const repository = createRepositoryMock([baseNotification]);
    const service = new DistressNotificationsService(repository);

    const result = await service.list({ readStatus: 'unread' });

    expect(repository.findForAdmin).toHaveBeenCalledWith({
      readStatus: 'unread',
    });
    expect(result.records[0]?.notificationId).toBe('dn_1001');
    expect(result.statusTabs).toEqual([
      { status: 'unread', label: '未读', count: 1 },
      { status: 'read', label: '已读', count: 0 },
    ]);
  });

  it('marks distress notification as read', async () => {
    const repository = createRepositoryMock([baseNotification]);
    const service = new DistressNotificationsService(repository);

    const result = await service.markRead('dn_1001');

    expect(repository.markReadByNotificationId).toHaveBeenCalledWith('dn_1001');
    expect(result.readStatus).toBe('read');
  });
});
