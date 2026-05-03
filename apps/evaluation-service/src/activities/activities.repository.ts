import { BaseRepository } from '@helpplay/mongo';
import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { FilterQuery, Model, UpdateQuery } from 'mongoose';

import { Activity } from './activity.entity';

export type ActivityAdminQuery = {
  title?: string;
  categoryId?: string;
  auditStatus?: string;
};

function escapeRegex(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

@Injectable()
export class ActivitiesRepository extends BaseRepository<Activity> {
  constructor(@InjectModel(Activity.name) model: Model<Activity>) {
    super(model);
  }

  async findForAdmin(query: ActivityAdminQuery): Promise<Activity[]> {
    const filter: FilterQuery<Activity> = {};
    if (query.title?.trim()) {
      filter.title = new RegExp(escapeRegex(query.title.trim()), 'i');
    }
    if (query.categoryId?.trim()) {
      filter.categoryId = query.categoryId.trim();
    }
    if (query.auditStatus?.trim()) {
      filter.auditStatus = query.auditStatus.trim();
    }
    const rows = await this.model.find(filter).sort({ numericId: -1 }).lean().exec();
    return rows as Activity[];
  }

  async createActivity(activity: Activity): Promise<Activity> {
    return this.create(activity);
  }

  async nextNumericId(): Promise<number> {
    const latest = await this.model.findOne({}).sort({ numericId: -1 }).lean().exec();
    return ((latest as Activity | null)?.numericId ?? 0) + 1;
  }

  async updateByActivityId(
    activityId: string,
    update: Partial<Activity>,
  ): Promise<Activity | null> {
    const payload: UpdateQuery<Activity> = {
      $set: {
        ...update,
        updatedAt: new Date().toISOString().slice(0, 19).replace('T', ' '),
      },
    };
    return this.updateOne({ activityId }, payload);
  }

  async deleteByActivityId(activityId: string): Promise<boolean> {
    return this.deleteOne({ activityId });
  }
}
