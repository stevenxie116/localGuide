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

describe('article categories api', () => {
  beforeEach(() => {
    get.mockReset();
    post.mockReset();
    patch.mockReset();
    remove.mockReset();
  });

  it('fetches article categories from the notifications admin endpoint', async () => {
    get.mockResolvedValue({
      data: {
        data: {
          categories: [{ categoryId: 'ac_1001' }],
        },
      },
    });

    const { fetchArticleCategories } = await import('./article-categories');
    const result = await fetchArticleCategories();

    expect(get).toHaveBeenCalledWith('/admin/notifications/article-categories');
    expect(result.categories[0]?.categoryId).toBe('ac_1001');
  });

  it('creates, updates, and deletes article categories', async () => {
    post.mockResolvedValue({ data: { data: { categoryId: 'ac_1001' } } });
    patch.mockResolvedValue({ data: { data: { categoryId: 'ac_1001', visible: false } } });
    remove.mockResolvedValue({ data: { data: { deleted: true } } });

    const { createArticleCategory, deleteArticleCategory, updateArticleCategory } =
      await import('./article-categories');

    await createArticleCategory({
      categoryName: '帮助中心',
      visible: true,
      sort: 0,
    });
    await updateArticleCategory('ac_1001', {
      visible: false,
    });
    const deleted = await deleteArticleCategory('ac_1001');

    expect(post).toHaveBeenCalledWith('/admin/notifications/article-categories', {
      categoryName: '帮助中心',
      visible: true,
      sort: 0,
    });
    expect(patch).toHaveBeenCalledWith('/admin/notifications/article-categories/ac_1001', {
      visible: false,
    });
    expect(remove).toHaveBeenCalledWith('/admin/notifications/article-categories/ac_1001');
    expect(deleted.deleted).toBe(true);
  });
});
