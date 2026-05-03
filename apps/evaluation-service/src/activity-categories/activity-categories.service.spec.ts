import { describe, expect, it, jest } from '@jest/globals';

import type { ActivityCategoriesRepository } from './activity-categories.repository';
import { ActivityCategoriesService } from './activity-categories.service';
import type { ActivityCategory } from './activity-category.entity';

const baseCategory: ActivityCategory = {
  categoryId: 'act_1001',
  categoryName: '钓鱼搭子',
  subtitle: '一起去钓鱼',
  sort: 2,
  visible: true,
  createdAt: '2026-05-02 10:00:00',
  updatedAt: '2026-05-02 10:00:00',
};

function createRepositoryMock(rows: ActivityCategory[]) {
  return {
    createCategory: jest.fn<() => Promise<ActivityCategory>>().mockResolvedValue(baseCategory),
    deleteByCategoryId: jest.fn<() => Promise<boolean>>().mockResolvedValue(true),
    findForAdmin: jest.fn<() => Promise<ActivityCategory[]>>().mockResolvedValue(rows),
    updateByCategoryId: jest.fn<() => Promise<ActivityCategory | null>>().mockResolvedValue({
      ...baseCategory,
      visible: false,
    }),
  } as unknown as jest.Mocked<ActivityCategoriesRepository>;
}

describe('ActivityCategoriesService', () => {
  it('returns activity categories filtered by category name, subtitle, and visible status', async () => {
    const repository = createRepositoryMock([baseCategory]);
    const service = new ActivityCategoriesService(repository);

    const result = await service.adminList({
      categoryName: '钓鱼',
      subtitle: '一起',
      visible: 'true',
    });

    expect(repository.findForAdmin).toHaveBeenCalledWith({
      categoryName: '钓鱼',
      subtitle: '一起',
      visible: true,
    });
    expect(result.categories[0]?.categoryId).toBe('act_1001');
  });

  it('creates, updates, and deletes activity categories', async () => {
    const repository = createRepositoryMock([baseCategory]);
    const service = new ActivityCategoriesService(repository);

    const created = await service.create({
      categoryName: '钓鱼搭子',
      subtitle: '一起去钓鱼',
      sort: 2,
      visible: true,
    });
    const updated = await service.update('act_1001', { visible: false });
    const deleted = await service.delete('act_1001');

    expect(repository.createCategory).toHaveBeenCalled();
    expect(created.categoryId).toBe('act_1001');
    expect(repository.updateByCategoryId).toHaveBeenCalledWith('act_1001', { visible: false });
    expect(updated.visible).toBe(false);
    expect(repository.deleteByCategoryId).toHaveBeenCalledWith('act_1001');
    expect(deleted).toEqual({ deleted: true });
  });
});
