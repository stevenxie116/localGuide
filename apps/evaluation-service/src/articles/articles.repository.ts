import { BaseRepository } from '@helpplay/mongo';
import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { FilterQuery, Model, UpdateQuery } from 'mongoose';

import { Article } from './article.entity';

export type ArticleAdminQuery = {
  title?: string;
  categoryName?: string;
  visible?: boolean;
};

function escapeRegex(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

@Injectable()
export class ArticlesRepository extends BaseRepository<Article> {
  constructor(@InjectModel(Article.name) model: Model<Article>) {
    super(model);
  }

  async findForAdmin(query: ArticleAdminQuery): Promise<Article[]> {
    const filter: FilterQuery<Article> = {};
    if (query.title?.trim()) {
      filter.title = new RegExp(escapeRegex(query.title.trim()), 'i');
    }
    if (query.categoryName?.trim()) {
      filter.categoryName = query.categoryName;
    }
    if (typeof query.visible === 'boolean') {
      filter.visible = query.visible;
    }
    const rows = await this.model
      .find(filter)
      .sort({ publishedAt: -1, articleId: -1 })
      .lean()
      .exec();
    return rows as Article[];
  }

  async findByArticleId(articleId: string): Promise<Article | null> {
    return this.findOne({ articleId });
  }

  async createArticle(article: Article): Promise<Article> {
    return this.create(article);
  }

  async updateByArticleId(articleId: string, update: Partial<Article>): Promise<Article | null> {
    const payload: UpdateQuery<Article> = {
      $set: {
        ...update,
        updatedAt: new Date().toISOString().slice(0, 19).replace('T', ' '),
      },
    };
    return this.updateOne({ articleId }, payload);
  }

  async deleteByArticleId(articleId: string): Promise<boolean> {
    return this.deleteOne({ articleId });
  }
}
