import { BaseRepository } from '@helpplay/mongo';
import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { FilterQuery, Model, UpdateQuery } from 'mongoose';

import { SystemNotice } from './system-notice.entity';

export type SystemNoticeAdminQuery = {
  title?: string;
};

function escapeRegex(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

@Injectable()
export class SystemNoticesRepository extends BaseRepository<SystemNotice> {
  constructor(@InjectModel(SystemNotice.name) model: Model<SystemNotice>) {
    super(model);
  }

  async findForAdmin(query: SystemNoticeAdminQuery): Promise<SystemNotice[]> {
    const filter: FilterQuery<SystemNotice> = {};
    if (query.title?.trim()) {
      filter.title = new RegExp(escapeRegex(query.title.trim()), 'i');
    }
    const rows = await this.model.find(filter).sort({ createdAt: -1, noticeId: -1 }).lean().exec();
    return rows as SystemNotice[];
  }

  async createNotice(notice: SystemNotice): Promise<SystemNotice> {
    return this.create(notice);
  }

  async updateByNoticeId(
    noticeId: string,
    update: Partial<SystemNotice>,
  ): Promise<SystemNotice | null> {
    const payload: UpdateQuery<SystemNotice> = {
      $set: {
        ...update,
        updatedAt: new Date().toISOString().slice(0, 19).replace('T', ' '),
      },
    };
    return this.updateOne({ noticeId }, payload);
  }

  async deleteByNoticeId(noticeId: string): Promise<boolean> {
    return this.deleteOne({ noticeId });
  }
}
