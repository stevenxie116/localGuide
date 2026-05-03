import { Injectable, NotFoundException } from '@nestjs/common';

import { ActivityCategoriesRepository } from './activity-categories.repository';
import { ActivityCategory } from './activity-category.entity';
import { ActivityCategoryQueryDto } from './dto/activity-category-query.dto';
import { CreateActivityCategoryRequestDto } from './dto/create-activity-category.request.dto';
import { UpdateActivityCategoryRequestDto } from './dto/update-activity-category.request.dto';

export type ActivityCategoryList = {
  categories: ActivityCategory[];
};

function nowText(): string {
  return new Date().toISOString().slice(0, 19).replace('T', ' ');
}

function buildCategoryId(): string {
  return `act_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
}

function parseVisible(value: string | undefined): boolean | undefined {
  if (value === 'true') return true;
  if (value === 'false') return false;
  return undefined;
}

@Injectable()
export class ActivityCategoriesService {
  constructor(private readonly repository: ActivityCategoriesRepository) {}

  async adminList(query: ActivityCategoryQueryDto): Promise<ActivityCategoryList> {
    const categories = await this.repository.findForAdmin({
      categoryName: query.categoryName,
      subtitle: query.subtitle,
      visible: parseVisible(query.visible),
    });
    return { categories };
  }

  async create(input: CreateActivityCategoryRequestDto): Promise<ActivityCategory> {
    const createdAt = nowText();
    return this.repository.createCategory({
      categoryId: buildCategoryId(),
      categoryName: input.categoryName,
      subtitle: input.subtitle,
      sort: input.sort,
      visible: input.visible,
      createdAt,
      updatedAt: createdAt,
    });
  }

  async update(
    categoryId: string,
    input: UpdateActivityCategoryRequestDto,
  ): Promise<ActivityCategory> {
    const updated = await this.repository.updateByCategoryId(categoryId, input);
    if (!updated) throw new NotFoundException('Activity category not found');
    return updated;
  }

  async delete(categoryId: string): Promise<{ deleted: true }> {
    const deleted = await this.repository.deleteByCategoryId(categoryId);
    if (!deleted) throw new NotFoundException('Activity category not found');
    return { deleted: true };
  }
}
