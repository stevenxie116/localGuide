import { Injectable, NotFoundException } from '@nestjs/common';

import { DistressNotification } from './distress-notification.entity';
import { DistressNotificationsRepository } from './distress-notifications.repository';
import { DistressNotificationQueryDto } from './dto/distress-notification-query.dto';

export type DistressNotificationOverview = {
  records: DistressNotification[];
  statusTabs: Array<{
    status: 'unread' | 'read';
    label: string;
    count: number;
  }>;
};

function statusTabs(rows: DistressNotification[]): DistressNotificationOverview['statusTabs'] {
  return [
    {
      status: 'unread',
      label: '未读',
      count: rows.filter((item) => item.readStatus === 'unread').length,
    },
    {
      status: 'read',
      label: '已读',
      count: rows.filter((item) => item.readStatus === 'read').length,
    },
  ];
}

@Injectable()
export class DistressNotificationsService {
  constructor(private readonly repository: DistressNotificationsRepository) {}

  async list(query: DistressNotificationQueryDto): Promise<DistressNotificationOverview> {
    const rows = await this.repository.findForAdmin({
      readStatus: query.readStatus,
    });
    return {
      records: rows,
      statusTabs: statusTabs(rows),
    };
  }

  async markRead(notificationId: string): Promise<DistressNotification> {
    const updated = await this.repository.markReadByNotificationId(notificationId);
    if (!updated) throw new NotFoundException('Distress notification not found');
    return updated;
  }
}
