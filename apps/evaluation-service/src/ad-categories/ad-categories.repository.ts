import { BaseRepository } from '@helpplay/mongo';
import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { FilterQuery, Model, UpdateQuery } from 'mongoose';

import { AdCategory } from './ad-category.entity';

export type AdCategoryAdminQuery = {
  categoryName?: string;
};

function escapeRegex(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

@Injectable()
export class AdCategoriesRepository extends BaseRepository<AdCategory> {
  constructor(@InjectModel(AdCategory.name) model: Model<AdCategory>) {
    super(model);
  }

  async findForAdmin(query: AdCategoryAdminQuery): Promise<AdCategory[]> {
    const filter: FilterQuery<AdCategory> = {};
    if (query.categoryName?.trim()) {
      filter.categoryName = new RegExp(escapeRegex(query.categoryName.trim()), 'i');
    }
    const rows = await this.model
      .find(filter)
      .sort({ createdAt: -1, categoryId: -1 })
      .lean()
      .exec();
    return rows as AdCategory[];
  }

  async createCategory(category: AdCategory): Promise<AdCategory> {
    return this.create(category);
  }

  async updateByCategoryId(
    categoryId: string,
    update: Partial<AdCategory>,
  ): Promise<AdCategory | null> {
    const payload: UpdateQuery<AdCategory> = {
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
