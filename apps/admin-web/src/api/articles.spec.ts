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

describe('articles api', () => {
  beforeEach(() => {
    get.mockReset();
    post.mockReset();
    patch.mockReset();
    remove.mockReset();
  });

  it('fetches articles and article detail from the notifications admin endpoint', async () => {
    get
      .mockResolvedValueOnce({
        data: {
          data: {
            articles: [{ articleId: 'ar_1001' }],
          },
        },
      })
      .mockResolvedValueOnce({
        data: {
          data: { articleId: 'ar_1001', title: '联系客服' },
        },
      });

    const { fetchArticleDetail, fetchArticles } = await import('./articles');
    const list = await fetchArticles({ title: '联系', categoryName: '帮助中心', visible: true });
    const detail = await fetchArticleDetail('ar_1001');

    expect(get).toHaveBeenNthCalledWith(1, '/admin/notifications/articles', {
      params: { title: '联系', categoryName: '帮助中心', visible: true },
    });
    expect(get).toHaveBeenNthCalledWith(2, '/admin/notifications/articles/ar_1001');
    expect(list.articles[0]?.articleId).toBe('ar_1001');
    expect(detail.title).toBe('联系客服');
  });

  it('creates, updates, and deletes articles', async () => {
    post.mockResolvedValue({ data: { data: { articleId: 'ar_1001' } } });
    patch.mockResolvedValue({ data: { data: { articleId: 'ar_1001', visible: false } } });
    remove.mockResolvedValue({ data: { data: { deleted: true } } });

    const { createArticle, deleteArticle, updateArticle } = await import('./articles');

    await createArticle({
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
    await updateArticle('ar_1001', { visible: false });
    const deleted = await deleteArticle('ar_1001');

    expect(post).toHaveBeenCalledWith('/admin/notifications/articles', {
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
    expect(patch).toHaveBeenCalledWith('/admin/notifications/articles/ar_1001', { visible: false });
    expect(remove).toHaveBeenCalledWith('/admin/notifications/articles/ar_1001');
    expect(deleted.deleted).toBe(true);
  });
});
