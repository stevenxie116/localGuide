import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';

import { ArticleCategoriesRepository } from './article-categories.repository';
import { ArticleCategory } from './article-category.entity';
import { CreateArticleCategoryRequestDto } from './dto/create-article-category.request.dto';
import { UpdateArticleCategoryRequestDto } from './dto/update-article-category.request.dto';

export type ArticleCategoryList = {
  categories: Array<ArticleCategory & { articleCount: number }>;
};

function nowText(): string {
  return new Date().toISOString().slice(0, 19).replace('T', ' ');
}

function buildCategoryId(): string {
  return `ac_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
}

@Injectable()
export class ArticleCategoriesService {
  constructor(private readonly repository: ArticleCategoriesRepository) {}

  async adminList(): Promise<ArticleCategoryList> {
    const categories = await this.repository.findForAdmin();
    const withCounts = await Promise.all(
      categories.map(async (item) => ({
        ...item,
        articleCount: await this.repository.countArticlesByCategoryName(item.categoryName),
      })),
    );
    return { categories: withCounts };
  }

  async create(input: CreateArticleCategoryRequestDto): Promise<ArticleCategory> {
    const createdAt = nowText();
    return this.repository.createCategory({
      categoryId: buildCategoryId(),
      categoryName: input.categoryName,
      visible: input.visible,
      sort: input.sort,
      createdAt,
      updatedAt: createdAt,
    });
  }

  async update(
    categoryId: string,
    input: UpdateArticleCategoryRequestDto,
  ): Promise<ArticleCategory> {
    const existing = await this.repository.findByCategoryId(categoryId);
    if (!existing) throw new NotFoundException('Article category not found');

    if (input.categoryName && input.categoryName !== existing.categoryName) {
      await this.repository.renameArticlesCategory(existing.categoryName, input.categoryName);
    }

    const updated = await this.repository.updateByCategoryId(categoryId, input);
    if (!updated) throw new NotFoundException('Article category not found');
    return updated;
  }

  async delete(categoryId: string): Promise<{ deleted: true }> {
    const existing = await this.repository.findByCategoryId(categoryId);
    if (!existing) throw new NotFoundException('Article category not found');

    const articleCount = await this.repository.countArticlesByCategoryName(existing.categoryName);
    if (articleCount > 0) {
      throw new BadRequestException('Category still has linked articles');
    }

    const deleted = await this.repository.deleteByCategoryId(categoryId);
    if (!deleted) throw new NotFoundException('Article category not found');
    return { deleted: true };
  }
}
