import { BaseRepository } from '@helpplay/mongo';
import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { FilterQuery, Model, UpdateQuery } from 'mongoose';

import { Article } from '../articles/article.entity';

import { ArticleCategory } from './article-category.entity';

@Injectable()
export class ArticleCategoriesRepository extends BaseRepository<ArticleCategory> {
  constructor(
    @InjectModel(ArticleCategory.name) private readonly categoryModel: Model<ArticleCategory>,
    @InjectModel(Article.name) private readonly articleModel: Model<Article>,
  ) {
    super(categoryModel);
  }

  async findForAdmin(): Promise<ArticleCategory[]> {
    const rows = await this.categoryModel.find({}).sort({ sort: -1, categoryId: -1 }).lean().exec();
    return rows as ArticleCategory[];
  }

  async findByCategoryId(categoryId: string): Promise<ArticleCategory | null> {
    return this.findOne({ categoryId });
  }

  async createCategory(category: ArticleCategory): Promise<ArticleCategory> {
    return this.create(category);
  }

  async updateByCategoryId(
    categoryId: string,
    update: Partial<ArticleCategory>,
  ): Promise<ArticleCategory | null> {
    const payload: UpdateQuery<ArticleCategory> = {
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

  async countArticlesByCategoryName(categoryName: string): Promise<number> {
    const filter: FilterQuery<Article> = { categoryName };
    return this.articleModel.countDocuments(filter).exec();
  }

  async renameArticlesCategory(fromName: string, toName: string): Promise<void> {
    const payload: UpdateQuery<Article> = {
      $set: {
        categoryName: toName,
        updatedAt: new Date().toISOString().slice(0, 19).replace('T', ' '),
      },
    };
    await this.articleModel.updateMany({ categoryName: fromName }, payload).exec();
  }
}
