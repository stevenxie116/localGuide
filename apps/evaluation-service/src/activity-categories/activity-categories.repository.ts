import { BaseRepository } from '@helpplay/mongo';
import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { FilterQuery, Model, UpdateQuery } from 'mongoose';

import { ActivityCategory } from './activity-category.entity';

export type ActivityCategoryAdminQuery = {
  categoryName?: string;
  subtitle?: string;
  visible?: boolean;
};

function escapeRegex(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

@Injectable()
export class ActivityCategoriesRepository extends BaseRepository<ActivityCategory> {
  constructor(@InjectModel(ActivityCategory.name) model: Model<ActivityCategory>) {
    super(model);
  }

  async findForAdmin(query: ActivityCategoryAdminQuery): Promise<ActivityCategory[]> {
    const filter: FilterQuery<ActivityCategory> = {};
    if (query.categoryName?.trim()) {
      filter.categoryName = new RegExp(escapeRegex(query.categoryName.trim()), 'i');
    }
    if (query.subtitle?.trim()) {
      filter.subtitle = new RegExp(escapeRegex(query.subtitle.trim()), 'i');
    }
    if (typeof query.visible === 'boolean') {
      filter.visible = query.visible;
    }
    const rows = await this.model.find(filter).sort({ sort: 1, categoryId: -1 }).lean().exec();
    return rows as ActivityCategory[];
  }

  async createCategory(category: ActivityCategory): Promise<ActivityCategory> {
    return this.create(category);
  }

  async updateByCategoryId(
    categoryId: string,
    update: Partial<ActivityCategory>,
  ): Promise<ActivityCategory | null> {
    const payload: UpdateQuery<ActivityCategory> = {
      $set: {
        ...update,
        updatedAt: new Date().toISOString().slice(0, 19).replace('T', ' '),
      },
    };
    return this.updateOne({ categoryId }, payload);
  }

  async deleteByCategoryId(categoryId: string): Promise<boolean> {
    return this.deleteOne({ categoryId });
  }
}
