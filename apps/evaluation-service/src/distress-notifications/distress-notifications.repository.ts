import { BaseRepository } from '@helpplay/mongo';
import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { FilterQuery, Model, UpdateQuery } from 'mongoose';

import { DistressNotification } from './distress-notification.entity';

export type DistressNotificationAdminQuery = {
  readStatus?: 'unread' | 'read';
};

@Injectable()
export class DistressNotificationsRepository extends BaseRepository<DistressNotification> {
  constructor(@InjectModel(DistressNotification.name) model: Model<DistressNotification>) {
    super(model);
  }

  async findForAdmin(query: DistressNotificationAdminQuery): Promise<DistressNotification[]> {
    const filter: FilterQuery<DistressNotification> = {};
    if (query.readStatus) {
      filter.readStatus = query.readStatus;
    }
    const rows = await this.model.find(filter).sort({ pushedAt: -1 }).lean().exec();
    return rows as DistressNotification[];
  }

  async markReadByNotificationId(notificationId: string): Promise<DistressNotification | null> {
    const readAt = new Date().toISOString().slice(0, 19).replace('T', ' ');
    const payload: UpdateQuery<DistressNotification> = {
      $set: {
        readAt,
        readStatus: 'read',
        updatedAt: readAt,
      },
    };
    return this.updateOne({ notificationId }, payload);
  }
}
