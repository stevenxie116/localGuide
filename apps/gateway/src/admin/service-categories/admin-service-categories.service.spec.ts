import { AuthUser } from '@helpplay/auth';
import { describe, expect, it, jest } from '@jest/globals';
import { BadGatewayException } from '@nestjs/common';

const request = jest.fn<
  () => Promise<{
    status: number;
    data: {
      data: unknown;
      message?: string;
    };
  }>
>();

jest.mock('axios', () => ({
  __esModule: true,
  default: {
    request,
  },
}));

describe('AdminServiceCategoriesService', () => {
  beforeEach(() => {
    request.mockReset();
    process.env.EVALUATION_SERVICE_URL = 'http://evaluation.local';
    process.env.INTERNAL_TOKEN = 'internal-token';
  });

  it('forwards service-category CRUD operations to evaluation-service', async () => {
    request
      .mockResolvedValueOnce({
        status: 200,
        data: { data: { categories: [{ categoryId: 'svc_1001' }] } },
      })
      .mockResolvedValueOnce({
        status: 200,
        data: { data: { categoryId: 'svc_1001' } },
      })
      .mockResolvedValueOnce({
        status: 200,
        data: { data: { categoryId: 'svc_1001', visible: false } },
      })
      .mockResolvedValueOnce({
        status: 200,
        data: { data: { deleted: true } },
      });

    const { AdminServiceCategoriesService } = await import('./admin-service-categories.service');
    const service = new AdminServiceCategoriesService();
    const user = { role: 'admin', userId: 'admin_1' } as AuthUser;

    await service.list({ categoryName: '上门陪伴', subtitle: '精选服务', visible: 'true' }, user);
    await service.create(
      {
        categoryName: '上门陪伴',
        subtitle: '精选服务',
        sort: 2,
        visible: true,
      },
      user,
    );
    await service.update('svc_1001', { visible: false }, user);
    await service.delete('svc_1001', user);

    expect(request).toHaveBeenNthCalledWith(
      1,
      expect.objectContaining({
        method: 'GET',
        url: 'http://evaluation.local/admin/services/categories',
        params: {
          categoryName: '上门陪伴',
          subtitle: '精选服务',
          visible: 'true',
        },
      }),
    );
    expect(request).toHaveBeenNthCalledWith(
      2,
      expect.objectContaining({
        method: 'POST',
        url: 'http://evaluation.local/admin/services/categories',
      }),
    );
    expect(request).toHaveBeenNthCalledWith(
      3,
      expect.objectContaining({
        method: 'PATCH',
        url: 'http://evaluation.local/admin/services/categories/svc_1001',
      }),
    );
    expect(request).toHaveBeenNthCalledWith(
      4,
      expect.objectContaining({
        method: 'DELETE',
        url: 'http://evaluation.local/admin/services/categories/svc_1001',
      }),
    );
  });

  it('omits blank query filters before forwarding service-category list requests', async () => {
    request.mockResolvedValueOnce({
      status: 200,
      data: { data: { categories: [] } },
    });

    const { AdminServiceCategoriesService } = await import('./admin-service-categories.service');
    const service = new AdminServiceCategoriesService();
    const user = { role: 'admin', userId: 'admin_1' } as AuthUser;

    await service.list({ categoryName: '', subtitle: '  ', visible: '' }, user);

    expect(request).toHaveBeenCalledWith(
      expect.objectContaining({
        params: {},
      }),
    );
  });

  it('uses the downstream message when evaluation-service rejects a category request', async () => {
    request.mockResolvedValueOnce({
      status: 400,
      data: {
        data: null,
        message: 'visible must be one of the following values: true, false',
      },
    });

    const { AdminServiceCategoriesService } = await import('./admin-service-categories.service');
    const service = new AdminServiceCategoriesService();
    const user = { role: 'admin', userId: 'admin_1' } as AuthUser;

    await expect(service.list({ visible: '' }, user)).rejects.toThrow(
      new BadGatewayException('visible must be one of the following values: true, false'),
    );
  });
});
