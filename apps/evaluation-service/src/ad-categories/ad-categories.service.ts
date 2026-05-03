import { Injectable, NotFoundException } from '@nestjs/common';

import { AdCategoriesRepository } from './ad-categories.repository';
import { AdCategory } from './ad-category.entity';
import { AdCategoryQueryDto } from './dto/ad-category-query.dto';
import { CreateAdCategoryRequestDto } from './dto/create-ad-category.request.dto';
import { UpdateAdCategoryRequestDto } from './dto/update-ad-category.request.dto';

export type AdCategoryList = {
  categories: AdCategory[];
};

function nowText(): string {
  return new Date().toISOString().slice(0, 19).replace('T', ' ');
}

function buildCategoryId(): string {
  return `ad_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
}

@Injectable()
export class AdCategoriesService {
  constructor(private readonly repository: AdCategoriesRepository) {}

  async adminList(query: AdCategoryQueryDto): Promise<AdCategoryList> {
    const categories = await this.repository.findForAdmin({
      categoryName: query.categoryName,
    });
    return { categories };
  }

  async create(input: CreateAdCategoryRequestDto): Promise<AdCategory> {
    const createdAt = nowText();
    return this.repository.createCategory({
      categoryId: buildCategoryId(),
      categoryName: input.categoryName,
      positionName: input.positionName,
      visible: input.visible,
      createdAt,
      updatedAt: createdAt,
    });
  }

  async update(categoryId: string, input: UpdateAdCategoryRequestDto): Promise<AdCategory> {
    const updated = await this.repository.updateByCategoryId(categoryId, input);
    if (!updated) throw new NotFoundException('Ad category not found');
    return updated;
  }

  async delete(categoryId: string): Promise<{ deleted: true }> {
    const deleted = await this.repository.deleteByCategoryId(categoryId);
    if (!deleted) throw new NotFoundException('Ad category not found');
    return { deleted: true };
  }
}
