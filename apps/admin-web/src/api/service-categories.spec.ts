import { beforeEach, describe, expect, it, vi } from 'vitest';

const get = vi.fn();
const post = vi.fn();
const patch = vi.fn();
const remove = vi.fn();

vi.mock('./http', () => ({
  http: {
    delete: remove,
    get,
    patch,
    post,
  },
}));

describe('service categories api', () => {
  beforeEach(() => {
    get.mockReset();
    post.mockReset();
    patch.mockReset();
    remove.mockReset();
  });

  it('fetches service categories from the service admin endpoint', async () => {
    get.mockResolvedValue({
      data: {
        data: {
          categories: [{ categoryId: 'svc_1001' }],
        },
      },
    });

    const { fetchServiceCategories } = await import('./service-categories');
    const result = await fetchServiceCategories({
      categoryName: '上门陪伴',
      subtitle: '精选服务',
      visible: 'true',
    });

    expect(get).toHaveBeenCalledWith('/admin/services/categories', {
      params: {
        categoryName: '上门陪伴',
        subtitle: '精选服务',
        visible: 'true',
      },
    });
    expect(result.categories[0]?.categoryId).toBe('svc_1001');
  });

  it('creates, updates, and deletes service categories', async () => {
    post.mockResolvedValue({ data: { data: { categoryId: 'svc_1001' } } });
    patch.mockResolvedValue({ data: { data: { categoryId: 'svc_1001', visible: false } } });
    remove.mockResolvedValue({ data: { data: { deleted: true } } });

    const { createServiceCategory, deleteServiceCategory, updateServiceCategory } =
      await import('./service-categories');

    await createServiceCategory({
      categoryName: '上门陪伴',
      subtitle: '精选服务',
      sort: 2,
      visible: true,
    });
    await updateServiceCategory('svc_1001', { visible: false });
    const deleted = await deleteServiceCategory('svc_1001');

    expect(post).toHaveBeenCalledWith('/admin/services/categories', {
      categoryName: '上门陪伴',
      subtitle: '精选服务',
      sort: 2,
      visible: true,
    });
    expect(patch).toHaveBeenCalledWith('/admin/services/categories/svc_1001', {
      visible: false,
    });
    expect(remove).toHaveBeenCalledWith('/admin/services/categories/svc_1001');
    expect(deleted.deleted).toBe(true);
  });
});
