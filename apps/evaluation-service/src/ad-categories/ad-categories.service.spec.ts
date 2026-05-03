import { describe, expect, it, jest } from '@jest/globals';

import type { AdCategoriesRepository } from './ad-categories.repository';
import { AdCategoriesService } from './ad-categories.service';
import type { AdCategory } from './ad-category.entity';

const baseCategory: AdCategory = {
  categoryId: 'ad_1001',
  categoryName: '商家',
  positionName: '商家顶部轮播',
  visible: true,
  createdAt: '2026-04-29 18:00:00',
  updatedAt: '2026-04-29 18:00:00',
};

function createRepositoryMock(rows: AdCategory[]) {
  return {
    createCategory: jest.fn<() => Promise<AdCategory>>().mockResolvedValue(baseCategory),
    deleteByCategoryId: jest.fn<() => Promise<boolean>>().mockResolvedValue(true),
    findForAdmin: jest.fn<() => Promise<AdCategory[]>>().mockResolvedValue(rows),
    updateByCategoryId: jest.fn<() => Promise<AdCategory | null>>().mockResolvedValue({
      ...baseCategory,
      visible: false,
    }),
  } as unknown as jest.Mocked<AdCategoriesRepository>;
}

describe('AdCategoriesService', () => {
  it('returns ad categories filtered by category name', async () => {
    const repository = createRepositoryMock([baseCategory]);
    const service = new AdCategoriesService(repository);

    const result = await service.adminList({ categoryName: '商家' });

    expect(repository.findForAdmin).toHaveBeenCalledWith({
      categoryName: '商家',
    });
    expect(result.categories[0]?.categoryId).toBe('ad_1001');
  });

  it('creates, updates, and deletes ad categories', async () => {
    const repository = createRepositoryMock([baseCategory]);
    const service = new AdCategoriesService(repository);

    const created = await service.create({
      categoryName: '商家',
      positionName: '商家顶部轮播',
      visible: true,
    });
    const updated = await service.update('ad_1001', { visible: false });
    const deleted = await service.delete('ad_1001');

    expect(repository.createCategory).toHaveBeenCalled();
    expect(created.categoryId).toBe('ad_1001');
    expect(repository.updateByCategoryId).toHaveBeenCalledWith('ad_1001', { visible: false });
    expect(updated.visible).toBe(false);
    expect(repository.deleteByCategoryId).toHaveBeenCalledWith('ad_1001');
    expect(deleted).toEqual({ deleted: true });
  });
});
