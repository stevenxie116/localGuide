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

describe('activity categories api', () => {
  beforeEach(() => {
    get.mockReset();
    post.mockReset();
    patch.mockReset();
    remove.mockReset();
  });

  it('fetches activity categories from the activity admin endpoint', async () => {
    get.mockResolvedValue({
      data: {
        data: {
          categories: [{ categoryId: 'act_1001' }],
        },
      },
    });

    const { fetchActivityCategories } = await import('./activity-categories');
    const result = await fetchActivityCategories({
      categoryName: '钓鱼搭子',
      subtitle: '一起去钓鱼',
      visible: 'true',
    });

    expect(get).toHaveBeenCalledWith('/admin/activities/categories', {
      params: {
        categoryName: '钓鱼搭子',
        subtitle: '一起去钓鱼',
        visible: 'true',
      },
    });
    expect(result.categories[0]?.categoryId).toBe('act_1001');
  });

  it('creates, updates, and deletes activity categories', async () => {
    post.mockResolvedValue({ data: { data: { categoryId: 'act_1001' } } });
    patch.mockResolvedValue({ data: { data: { categoryId: 'act_1001', visible: false } } });
    remove.mockResolvedValue({ data: { data: { deleted: true } } });

    const { createActivityCategory, deleteActivityCategory, updateActivityCategory } =
      await import('./activity-categories');

    await createActivityCategory({
      categoryName: '钓鱼搭子',
      subtitle: '一起去钓鱼',
      sort: 2,
      visible: true,
    });
    await updateActivityCategory('act_1001', { visible: false });
    const deleted = await deleteActivityCategory('act_1001');

    expect(post).toHaveBeenCalledWith('/admin/activities/categories', {
      categoryName: '钓鱼搭子',
      subtitle: '一起去钓鱼',
      sort: 2,
      visible: true,
    });
    expect(patch).toHaveBeenCalledWith('/admin/activities/categories/act_1001', {
      visible: false,
    });
    expect(remove).toHaveBeenCalledWith('/admin/activities/categories/act_1001');
    expect(deleted.deleted).toBe(true);
  });
});
