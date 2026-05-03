import { describe, expect, it, jest } from '@jest/globals';

import type { ServiceRecord } from './service.entity';
import type { ServicesRepository } from './services.repository';
import { ServicesService } from './services.service';

const baseService: ServiceRecord = {
  serviceId: 'service_1001',
  numericId: 32,
  serviceName: '搓蛋',
  subtitle: '搓蛋',
  categoryId: 'svc_1001',
  categoryName: '同城娱乐',
  coverImage: 'https://example.com/cover.jpg',
  carouselImages: ['https://example.com/banner.jpg'],
  videoCoverUrl: 'https://example.com/video-cover.jpg',
  videoUrl: 'https://example.com/video.mp4',
  serviceCities: ['海南省/三亚市', '广东省/广州市'],
  serviceDurationMinutes: 60,
  escortMinPrice: 0,
  escortMaxPrice: 0,
  price: 300,
  originalPrice: 350,
  visible: false,
  serviceIntroduction: '<p>服务介绍</p>',
  orderNotice: '<p>下单须知</p>',
  forbiddenDescription: '<p>禁忌说明</p>',
  minimumServiceMinutes: 60,
  virtualOrderCount: 0,
  minimumSelectableQuantity: 0,
  minimumAddQuantity: 0,
  forceUpdatePrice: false,
  forcedPrice: 300,
  memberOnly: false,
  carFeeMode: 'distance',
  timeDisplayFormat: 'hour',
  sort: 31,
  createdAt: '2026-05-02 10:00:00',
  updatedAt: '2026-05-02 10:00:00',
};

function createRepositoryMock(rows: ServiceRecord[]) {
  return {
    createService: jest.fn<() => Promise<ServiceRecord>>().mockResolvedValue(baseService),
    deleteByServiceId: jest.fn<() => Promise<boolean>>().mockResolvedValue(true),
    findByServiceId: jest.fn<() => Promise<ServiceRecord | null>>().mockResolvedValue(baseService),
    findForAdmin: jest.fn<() => Promise<ServiceRecord[]>>().mockResolvedValue(rows),
    nextNumericId: jest.fn<() => Promise<number>>().mockResolvedValue(32),
    updateByServiceId: jest.fn<() => Promise<ServiceRecord | null>>().mockResolvedValue({
      ...baseService,
      visible: true,
    }),
  } as unknown as jest.Mocked<ServicesRepository>;
}

describe('ServicesService', () => {
  it('returns services filtered by name, category, and visible status', async () => {
    const repository = createRepositoryMock([baseService]);
    const service = new ServicesService(repository);

    const result = await service.adminList({
      serviceName: '搓',
      categoryId: 'svc_1001',
      visible: 'false',
    });

    expect(repository.findForAdmin).toHaveBeenCalledWith({
      serviceName: '搓',
      categoryId: 'svc_1001',
      visible: false,
    });
    expect(result.services[0]?.serviceId).toBe('service_1001');
  });

  it('loads detail and creates, updates, and deletes services', async () => {
    const repository = createRepositoryMock([baseService]);
    const service = new ServicesService(repository);

    const detail = await service.detail('service_1001');
    const created = await service.create({
      serviceName: '搓蛋',
      subtitle: '搓蛋',
      categoryId: 'svc_1001',
      categoryName: '同城娱乐',
      coverImage: 'https://example.com/cover.jpg',
      carouselImages: ['https://example.com/banner.jpg'],
      videoCoverUrl: 'https://example.com/video-cover.jpg',
      videoUrl: 'https://example.com/video.mp4',
      serviceCities: ['海南省/三亚市', '广东省/广州市'],
      serviceDurationMinutes: 60,
      escortMinPrice: 0,
      escortMaxPrice: 0,
      price: 300,
      originalPrice: 350,
      visible: false,
      serviceIntroduction: '<p>服务介绍</p>',
      orderNotice: '<p>下单须知</p>',
      forbiddenDescription: '<p>禁忌说明</p>',
      minimumServiceMinutes: 60,
      virtualOrderCount: 0,
      minimumSelectableQuantity: 0,
      minimumAddQuantity: 0,
      forceUpdatePrice: false,
      forcedPrice: 300,
      memberOnly: false,
      carFeeMode: 'distance',
      timeDisplayFormat: 'hour',
      sort: 31,
    });
    const updated = await service.update('service_1001', { visible: true });
    const deleted = await service.delete('service_1001');

    expect(repository.findByServiceId).toHaveBeenCalledWith('service_1001');
    expect(detail.serviceName).toBe('搓蛋');
    expect(repository.createService).toHaveBeenCalled();
    expect(created.numericId).toBe(32);
    expect(repository.updateByServiceId).toHaveBeenCalledWith('service_1001', { visible: true });
    expect(updated.visible).toBe(true);
    expect(repository.deleteByServiceId).toHaveBeenCalledWith('service_1001');
    expect(deleted).toEqual({ deleted: true });
  });
});
