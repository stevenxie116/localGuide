import { BaseRepository } from '@helpplay/mongo';
import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { FilterQuery, Model, UpdateQuery } from 'mongoose';

import { ServiceCategory } from './service-category.entity';

export type ServiceCategoryAdminQuery = {
  categoryName?: string;
  subtitle?: string;
  visible?: boolean;
};

function escapeRegex(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function nowText(): string {
  return new Date().toISOString().slice(0, 19).replace('T', ' ');
}

@Injectable()
export class ServiceCategoriesRepository extends BaseRepository<ServiceCategory> {
  constructor(@InjectModel(ServiceCategory.name) model: Model<ServiceCategory>) {
    super(model);
  }

  async findForAdmin(query: ServiceCategoryAdminQuery): Promise<ServiceCategory[]> {
    const filter: FilterQuery<ServiceCategory> = {};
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
    return rows as ServiceCategory[];
  }

  async createCategory(category: ServiceCategory): Promise<ServiceCategory> {
    return this.create(category);
  }

  async updateByCategoryId(
    categoryId: string,
    update: Partial<ServiceCategory>,
  ): Promise<ServiceCategory | null> {
    const payload: UpdateQuery<ServiceCategory> = {
      $set: {
        ...update,
        updatedAt: nowText(),
      },
    };
    return this.updateOne({ categoryId }, payload);
  }

  async deleteByCategoryId(categoryId: string): Promise<boolean> {
    return this.deleteOne({ categoryId });
  }
}
