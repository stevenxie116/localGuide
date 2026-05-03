import { describe, expect, it, jest } from '@jest/globals';

import type { ArticleCategoriesRepository } from './article-categories.repository';
import { ArticleCategoriesService } from './article-categories.service';
import type { ArticleCategory } from './article-category.entity';

const baseCategory: ArticleCategory = {
  categoryId: 'ac_1001',
  categoryName: '帮助中心',
  visible: true,
  sort: 0,
  createdAt: '2026-04-29 20:00:00',
  updatedAt: '2026-04-29 20:00:00',
};

function createRepositoryMock(rows: ArticleCategory[]) {
  return {
    countArticlesByCategoryName: jest.fn<() => Promise<number>>().mockResolvedValue(2),
    createCategory: jest.fn<() => Promise<ArticleCategory>>().mockResolvedValue(baseCategory),
    deleteByCategoryId: jest.fn<() => Promise<boolean>>().mockResolvedValue(true),
    findByCategoryId: jest
      .fn<() => Promise<ArticleCategory | null>>()
      .mockResolvedValue(baseCategory),
    findForAdmin: jest.fn<() => Promise<ArticleCategory[]>>().mockResolvedValue(rows),
    renameArticlesCategory: jest.fn<() => Promise<void>>().mockResolvedValue(),
    updateByCategoryId: jest.fn<() => Promise<ArticleCategory | null>>().mockResolvedValue({
      ...baseCategory,
      visible: false,
    }),
  } as unknown as jest.Mocked<ArticleCategoriesRepository>;
}

describe('ArticleCategoriesService', () => {
  it('returns article categories with article count', async () => {
    const repository = createRepositoryMock([baseCategory]);
    const service = new ArticleCategoriesService(repository);

    const result = await service.adminList();

    expect(repository.findForAdmin).toHaveBeenCalled();
    expect(result.categories[0]?.articleCount).toBe(2);
  });

  it('creates, updates, and deletes article categories', async () => {
    const repository = createRepositoryMock([baseCategory]);
    repository.countArticlesByCategoryName.mockResolvedValueOnce(0);
    const service = new ArticleCategoriesService(repository);

    const created = await service.create({
      categoryName: '帮助中心',
      visible: true,
      sort: 0,
    });
    const updated = await service.update('ac_1001', {
      categoryName: '帮助与客服',
      visible: false,
    });
    const deleted = await service.delete('ac_1001');

    expect(created.categoryId).toBe('ac_1001');
    expect(repository.renameArticlesCategory).toHaveBeenCalledWith('帮助中心', '帮助与客服');
    expect(updated.visible).toBe(false);
    expect(repository.deleteByCategoryId).toHaveBeenCalledWith('ac_1001');
    expect(deleted).toEqual({ deleted: true });
  });

  it('prevents deleting categories that still have linked articles', async () => {
    const repository = createRepositoryMock([baseCategory]);
    repository.countArticlesByCategoryName.mockResolvedValueOnce(3);
    const service = new ArticleCategoriesService(repository);

    await expect(service.delete('ac_1001')).rejects.toThrow('Category still has linked articles');
    expect(repository.deleteByCategoryId).not.toHaveBeenCalled();
  });
});
