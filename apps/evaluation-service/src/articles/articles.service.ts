import { Injectable, NotFoundException } from '@nestjs/common';

import { Article } from './article.entity';
import { ArticlesRepository } from './articles.repository';
import { ArticleQueryDto } from './dto/article-query.dto';
import { CreateArticleRequestDto } from './dto/create-article.request.dto';
import { UpdateArticleRequestDto } from './dto/update-article.request.dto';

export type ArticleList = {
  articles: Article[];
};

function nowText(): string {
  return new Date().toISOString().slice(0, 19).replace('T', ' ');
}

function buildArticleId(): string {
  return `ar_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
}

@Injectable()
export class ArticlesService {
  constructor(private readonly repository: ArticlesRepository) {}

  async adminList(query: ArticleQueryDto): Promise<ArticleList> {
    const articles = await this.repository.findForAdmin({
      title: query.title,
      categoryName: query.categoryName,
      visible: query.visible === undefined ? undefined : query.visible === 'true',
    });
    return { articles };
  }

  async detail(articleId: string): Promise<Article> {
    const article = await this.repository.findByArticleId(articleId);
    if (!article) throw new NotFoundException('Article not found');
    return article;
  }

  async create(input: CreateArticleRequestDto): Promise<Article> {
    const createdAt = nowText();
    return this.repository.createArticle({
      articleId: buildArticleId(),
      title: input.title,
      categoryName: input.categoryName,
      introduction: input.introduction,
      summary: input.summary,
      coverUrl: input.coverUrl,
      author: input.author,
      sort: input.sort,
      initialViewCount: input.initialViewCount,
      viewCount: input.initialViewCount,
      visible: input.visible,
      content: input.content,
      publishedAt: createdAt,
      createdAt,
      updatedAt: createdAt,
    });
  }

  async update(articleId: string, input: UpdateArticleRequestDto): Promise<Article> {
    const updated = await this.repository.updateByArticleId(articleId, input);
    if (!updated) throw new NotFoundException('Article not found');
    return updated;
  }

  async delete(articleId: string): Promise<{ deleted: true }> {
    const deleted = await this.repository.deleteByArticleId(articleId);
    if (!deleted) throw new NotFoundException('Article not found');
    return { deleted: true };
  }
}
