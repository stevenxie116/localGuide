import { describe, expect, it, jest } from '@jest/globals';

import type { ServiceCategoriesRepository } from './service-categories.repository';
import { ServiceCategoriesService } from './service-categories.service';
import type { ServiceCategory } from './service-category.entity';

const baseCategory: ServiceCategory = {
  categoryId: 'svc_1001',
  categoryName: '上门陪伴',
  subtitle: '精选服务',
  sort: 2,
  visible: true,
  createdAt: '2026-05-02 10:00:00',
  updatedAt: '2026-05-02 10:00:00',
};

function createRepositoryMock(rows: ServiceCategory[]) {
  return {
    createCategory: jest.fn<() => Promise<ServiceCategory>>().mockResolvedValue(baseCategory),
    deleteByCategoryId: jest.fn<() => Promise<boolean>>().mockResolvedValue(true),
    findForAdmin: jest.fn<() => Promise<ServiceCategory[]>>().mockResolvedValue(rows),
    updateByCategoryId: jest.fn<() => Promise<ServiceCategory | null>>().mockResolvedValue({
      ...baseCategory,
      visible: false,
    }),
  } as unknown as jest.Mocked<ServiceCategoriesRepository>;
}

describe('ServiceCategoriesService', () => {
  it('returns service categories filtered by category name, subtitle, and visible status', async () => {
    const repository = createRepositoryMock([baseCategory]);
    const service = new ServiceCategoriesService(repository);

    const result = await service.adminList({
      categoryName: '陪伴',
      subtitle: '精选',
      visible: 'true',
    });

    expect(repository.findForAdmin).toHaveBeenCalledWith({
      categoryName: '陪伴',
      subtitle: '精选',
      visible: true,
    });
    expect(result.categories[0]?.categoryId).toBe('svc_1001');
  });

  it('creates, updates, and deletes service categories', async () => {
    const repository = createRepositoryMock([baseCategory]);
    const service = new ServiceCategoriesService(repository);

    const created = await service.create({
      categoryName: '上门陪伴',
      subtitle: '精选服务',
      sort: 2,
      visible: true,
    });
    const updated = await service.update('svc_1001', { visible: false });
    const deleted = await service.delete('svc_1001');

    expect(repository.createCategory).toHaveBeenCalled();
    expect(created.categoryId).toBe('svc_1001');
    expect(repository.updateByCategoryId).toHaveBeenCalledWith('svc_1001', { visible: false });
    expect(updated.visible).toBe(false);
    expect(repository.deleteByCategoryId).toHaveBeenCalledWith('svc_1001');
    expect(deleted).toEqual({ deleted: true });
  });
});
