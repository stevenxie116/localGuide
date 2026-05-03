import { describe, expect, it, jest } from '@jest/globals';

import type { Article } from './article.entity';
import type { ArticlesRepository } from './articles.repository';
import { ArticlesService } from './articles.service';

const baseArticle: Article = {
  articleId: 'ar_1001',
  title: '联系客服',
  categoryName: '帮助中心',
  introduction: '联系客服介绍',
  summary: '联系客服摘要',
  coverUrl: 'https://example.com/cover.jpg',
  author: '游标科技',
  sort: 0,
  initialViewCount: 0,
  viewCount: 83,
  visible: true,
  content: '文章内容',
  publishedAt: '2024-12-04 10:38:46',
  createdAt: '2024-12-04 10:38:46',
  updatedAt: '2024-12-04 10:38:46',
};

function createRepositoryMock(rows: Article[]) {
  return {
    createArticle: jest.fn<() => Promise<Article>>().mockResolvedValue(baseArticle),
    deleteByArticleId: jest.fn<() => Promise<boolean>>().mockResolvedValue(true),
    findByArticleId: jest.fn<() => Promise<Article | null>>().mockResolvedValue(baseArticle),
    findForAdmin: jest.fn<() => Promise<Article[]>>().mockResolvedValue(rows),
    updateByArticleId: jest.fn<() => Promise<Article | null>>().mockResolvedValue({
      ...baseArticle,
      visible: false,
    }),
  } as unknown as jest.Mocked<ArticlesRepository>;
}

describe('ArticlesService', () => {
  it('returns articles filtered by title/category/visible', async () => {
    const repository = createRepositoryMock([baseArticle]);
    const service = new ArticlesService(repository);

    const result = await service.adminList({
      title: '联系',
      categoryName: '帮助中心',
      visible: 'true',
    });

    expect(repository.findForAdmin).toHaveBeenCalledWith({
      title: '联系',
      categoryName: '帮助中心',
      visible: true,
    });
    expect(result.articles[0]?.articleId).toBe('ar_1001');
  });

  it('returns detail and supports create/update/delete', async () => {
    const repository = createRepositoryMock([baseArticle]);
    const service = new ArticlesService(repository);

    const detail = await service.detail('ar_1001');
    const created = await service.create({
      title: '联系客服',
      categoryName: '帮助中心',
      introduction: '联系客服介绍',
      summary: '联系客服摘要',
      coverUrl: 'https://example.com/cover.jpg',
      author: '游标科技',
      sort: 0,
      initialViewCount: 0,
      visible: true,
      content: '文章内容',
    });
    const updated = await service.update('ar_1001', { visible: false });
    const deleted = await service.delete('ar_1001');

    expect(detail.articleId).toBe('ar_1001');
    expect(created.articleId).toBe('ar_1001');
    expect(updated.visible).toBe(false);
    expect(repository.deleteByArticleId).toHaveBeenCalledWith('ar_1001');
    expect(deleted).toEqual({ deleted: true });
  });
});
