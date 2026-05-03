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

describe('ad banners api', () => {
  beforeEach(() => {
    get.mockReset();
    post.mockReset();
    patch.mockReset();
    remove.mockReset();
  });

  it('fetches ad banners from the ads admin endpoint', async () => {
    get.mockResolvedValue({
      data: {
        data: {
          banners: [{ bannerId: 'bn_1001' }],
        },
      },
    });

    const { fetchAdBanners } = await import('./ad-banners');
    const result = await fetchAdBanners({ title: '首页' });

    expect(get).toHaveBeenCalledWith('/admin/ads/banners', {
      params: { title: '首页' },
    });
    expect(result.banners[0]?.bannerId).toBe('bn_1001');
  });

  it('creates, updates, and deletes ad banners', async () => {
    post.mockResolvedValue({ data: { data: { bannerId: 'bn_1001' } } });
    patch.mockResolvedValue({ data: { data: { bannerId: 'bn_1001', visible: false } } });
    remove.mockResolvedValue({ data: { data: { deleted: true } } });

    const { createAdBanner, deleteAdBanner, updateAdBanner } = await import('./ad-banners');

    await createAdBanner({
      title: '约搭顶部轮播',
      imageUrl: 'https://example.com/banner.jpg',
      visible: true,
      adType: 'internal_page',
      categoryId: 'ad_1001',
      categoryName: '约搭顶部轮播',
      boundTopicName: '主题2',
      jumpUrl: '/topic/2',
    });
    await updateAdBanner('bn_1001', {
      visible: false,
    });
    const deleted = await deleteAdBanner('bn_1001');

    expect(post).toHaveBeenCalledWith('/admin/ads/banners', {
      title: '约搭顶部轮播',
      imageUrl: 'https://example.com/banner.jpg',
      visible: true,
      adType: 'internal_page',
      categoryId: 'ad_1001',
      categoryName: '约搭顶部轮播',
      boundTopicName: '主题2',
      jumpUrl: '/topic/2',
    });
    expect(patch).toHaveBeenCalledWith('/admin/ads/banners/bn_1001', {
      visible: false,
    });
    expect(remove).toHaveBeenCalledWith('/admin/ads/banners/bn_1001');
    expect(deleted.deleted).toBe(true);
  });
});
