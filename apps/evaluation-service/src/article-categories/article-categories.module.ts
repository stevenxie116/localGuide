import { AuthModule } from '@helpplay/auth';
import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';

import { Article, ArticleSchema } from '../articles/article.entity';

import { ArticleCategoriesController } from './article-categories.controller';
import { ArticleCategoriesRepository } from './article-categories.repository';
import { ArticleCategoriesService } from './article-categories.service';
import { ArticleCategory, ArticleCategorySchema } from './article-category.entity';

function requireEnv(name: string, forbiddenValues: string[] = []): string {
  const value = process.env[name];
  if (!value || value.trim().length === 0) {
    throw new Error(`[evaluation-service] 环境变量 ${name} 未设置`);
  }
  if (forbiddenValues.includes(value)) {
    throw new Error(`[evaluation-service] 环境变量 ${name} 使用了默认占位值，请修改为实际值`);
  }
  return value;
}

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: ArticleCategory.name, schema: ArticleCategorySchema },
      { name: Article.name, schema: ArticleSchema },
    ]),
    AuthModule.forDownstream({
      internalToken: requireEnv('INTERNAL_TOKEN', ['change-me-internal-32-bytes-random']),
    }),
  ],
  controllers: [ArticleCategoriesController],
  providers: [ArticleCategoriesRepository, ArticleCategoriesService],
})
export class ArticleCategoriesModule {}
