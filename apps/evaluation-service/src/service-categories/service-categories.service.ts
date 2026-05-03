import { Injectable, NotFoundException } from '@nestjs/common';

import { CreateServiceCategoryRequestDto } from './dto/create-service-category.request.dto';
import { ServiceCategoryQueryDto } from './dto/service-category-query.dto';
import { UpdateServiceCategoryRequestDto } from './dto/update-service-category.request.dto';
import { ServiceCategoriesRepository } from './service-categories.repository';
import { ServiceCategory } from './service-category.entity';

export type ServiceCategoryList = {
  categories: ServiceCategory[];
};

function nowText(): string {
  return new Date().toISOString().slice(0, 19).replace('T', ' ');
}

function buildCategoryId(): string {
  return `svc_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
}

function parseVisible(value: string | undefined): boolean | undefined {
  if (value === 'true') return true;
  if (value === 'false') return false;
  return undefined;
}

@Injectable()
export class ServiceCategoriesService {
  constructor(private readonly repository: ServiceCategoriesRepository) {}

  async adminList(query: ServiceCategoryQueryDto): Promise<ServiceCategoryList> {
    const categories = await this.repository.findForAdmin({
      categoryName: query.categoryName,
      subtitle: query.subtitle,
      visible: parseVisible(query.visible),
    });
    return { categories };
  }

  async create(input: CreateServiceCategoryRequestDto): Promise<ServiceCategory> {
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
    input: UpdateServiceCategoryRequestDto,
  ): Promise<ServiceCategory> {
    const updated = await this.repository.updateByCategoryId(categoryId, input);
    if (!updated) throw new NotFoundException('Service category not found');
    return updated;
  }

  async delete(categoryId: string): Promise<{ deleted: true }> {
    const deleted = await this.repository.deleteByCategoryId(categoryId);
    if (!deleted) throw new NotFoundException('Service category not found');
    return { deleted: true };
  }
}
