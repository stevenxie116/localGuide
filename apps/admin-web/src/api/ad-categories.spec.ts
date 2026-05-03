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

describe('ad categories api', () => {
  beforeEach(() => {
    get.mockReset();
    post.mockReset();
    patch.mockReset();
    remove.mockReset();
  });

  it('fetches ad categories from the ads admin endpoint', async () => {
    get.mockResolvedValue({
      data: {
        data: {
          categories: [{ categoryId: 'ad_1001' }],
        },
      },
    });

    const { fetchAdCategories } = await import('./ad-categories');
    const result = await fetchAdCategories({ categoryName: '商家' });

    expect(get).toHaveBeenCalledWith('/admin/ads/categories', {
      params: { categoryName: '商家' },
    });
    expect(result.categories[0]?.categoryId).toBe('ad_1001');
  });

  it('creates, updates, and deletes ad categories', async () => {
    post.mockResolvedValue({ data: { data: { categoryId: 'ad_1001' } } });
    patch.mockResolvedValue({ data: { data: { categoryId: 'ad_1001', visible: false } } });
    remove.mockResolvedValue({ data: { data: { deleted: true } } });

    const { createAdCategory, deleteAdCategory, updateAdCategory } =
      await import('./ad-categories');

    await createAdCategory({
      categoryName: '商家',
      positionName: '商家顶部轮播',
      visible: true,
    });
    await updateAdCategory('ad_1001', {
      visible: false,
    });
    const deleted = await deleteAdCategory('ad_1001');

    expect(post).toHaveBeenCalledWith('/admin/ads/categories', {
      categoryName: '商家',
      positionName: '商家顶部轮播',
      visible: true,
    });
    expect(patch).toHaveBeenCalledWith('/admin/ads/categories/ad_1001', {
      visible: false,
    });
    expect(remove).toHaveBeenCalledWith('/admin/ads/categories/ad_1001');
    expect(deleted.deleted).toBe(true);
  });
});
