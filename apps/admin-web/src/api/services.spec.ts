import { beforeEach, describe, expect, it, vi } from 'vitest';

import type { CreateServicePayload } from '@/types/admin';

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

const servicePayload: CreateServicePayload = {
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
};

describe('services api', () => {
  beforeEach(() => {
    get.mockReset();
    post.mockReset();
    patch.mockReset();
    remove.mockReset();
  });

  it('fetches service list and detail from service admin endpoints', async () => {
    get
      .mockResolvedValueOnce({
        data: {
          data: {
            services: [{ serviceId: 'service_1001' }],
          },
        },
      })
      .mockResolvedValueOnce({
        data: {
          data: { serviceId: 'service_1001', serviceName: '搓蛋' },
        },
      });

    const { fetchServiceDetail, fetchServices } = await import('./services');
    const result = await fetchServices({
      serviceName: '搓蛋',
      categoryId: 'svc_1001',
      visible: 'false',
    });
    const detail = await fetchServiceDetail('service_1001');

    expect(get).toHaveBeenNthCalledWith(1, '/admin/services', {
      params: {
        serviceName: '搓蛋',
        categoryId: 'svc_1001',
        visible: 'false',
      },
    });
    expect(get).toHaveBeenNthCalledWith(2, '/admin/services/service_1001');
    expect(result.services[0]?.serviceId).toBe('service_1001');
    expect(detail.serviceName).toBe('搓蛋');
  });

  it('creates, updates, and deletes services', async () => {
    post.mockResolvedValue({ data: { data: { serviceId: 'service_1001' } } });
    patch.mockResolvedValue({ data: { data: { serviceId: 'service_1001', visible: true } } });
    remove.mockResolvedValue({ data: { data: { deleted: true } } });

    const { createService, deleteService, updateService } = await import('./services');

    await createService(servicePayload);
    await updateService('service_1001', { visible: true, sort: 30 });
    const deleted = await deleteService('service_1001');

    expect(post).toHaveBeenCalledWith('/admin/services', servicePayload);
    expect(patch).toHaveBeenCalledWith('/admin/services/service_1001', {
      visible: true,
      sort: 30,
    });
    expect(remove).toHaveBeenCalledWith('/admin/services/service_1001');
    expect(deleted.deleted).toBe(true);
  });
});
