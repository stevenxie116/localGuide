import { describe, expect, it, jest } from '@jest/globals';

import type { AdBanner } from './ad-banner.entity';
import type { AdBannersRepository } from './ad-banners.repository';
import { AdBannersService } from './ad-banners.service';

const baseBanner: AdBanner = {
  bannerId: 'bn_1001',
  title: '约搭顶部轮播',
  imageUrl: 'https://example.com/banner.jpg',
  visible: true,
  adType: 'internal_page',
  category: {
    categoryId: 'ad_1001',
    categoryName: '约搭顶部轮播',
  },
  boundTopicName: '主题2',
  jumpUrl: '/topic/2',
  createdAt: '2026-04-29 19:00:00',
  updatedAt: '2026-04-29 19:00:00',
};

function createRepositoryMock(rows: AdBanner[]) {
  return {
    createBanner: jest.fn<() => Promise<AdBanner>>().mockResolvedValue(baseBanner),
    deleteByBannerId: jest.fn<() => Promise<boolean>>().mockResolvedValue(true),
    findForAdmin: jest.fn<() => Promise<AdBanner[]>>().mockResolvedValue(rows),
    updateByBannerId: jest.fn<() => Promise<AdBanner | null>>().mockResolvedValue({
      ...baseBanner,
      visible: false,
    }),
  } as unknown as jest.Mocked<AdBannersRepository>;
}

describe('AdBannersService', () => {
  it('returns ad banners filtered by title', async () => {
    const repository = createRepositoryMock([baseBanner]);
    const service = new AdBannersService(repository);

    const result = await service.adminList({ title: '约搭' });

    expect(repository.findForAdmin).toHaveBeenCalledWith({
      title: '约搭',
    });
    expect(result.banners[0]?.bannerId).toBe('bn_1001');
  });

  it('creates, updates, and deletes ad banners', async () => {
    const repository = createRepositoryMock([baseBanner]);
    const service = new AdBannersService(repository);

    const created = await service.create({
      title: '约搭顶部轮播',
      imageUrl: 'https://example.com/banner.jpg',
      visible: true,
      adType: 'internal_page',
      categoryId: 'ad_1001',
      categoryName: '约搭顶部轮播',
      boundTopicName: '主题2',
      jumpUrl: '/topic/2',
    });
    const updated = await service.update('bn_1001', { visible: false });
    const deleted = await service.delete('bn_1001');

    expect(repository.createBanner).toHaveBeenCalled();
    expect(created.bannerId).toBe('bn_1001');
    expect(repository.updateByBannerId).toHaveBeenCalledWith('bn_1001', { visible: false });
    expect(updated.visible).toBe(false);
    expect(repository.deleteByBannerId).toHaveBeenCalledWith('bn_1001');
    expect(deleted).toEqual({ deleted: true });
  });
});
