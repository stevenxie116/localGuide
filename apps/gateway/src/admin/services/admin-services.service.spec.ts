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

describe('AdminServicesService', () => {
  beforeEach(() => {
    request.mockReset();
    process.env.EVALUATION_SERVICE_URL = 'http://evaluation.local';
    process.env.INTERNAL_TOKEN = 'internal-token';
  });

  it('forwards service CRUD operations to evaluation-service', async () => {
    request
      .mockResolvedValueOnce({
        status: 200,
        data: { data: { services: [{ serviceId: 'service_1001' }] } },
      })
      .mockResolvedValueOnce({
        status: 200,
        data: { data: { serviceId: 'service_1001', serviceName: '搓蛋' } },
      })
      .mockResolvedValueOnce({
        status: 200,
        data: { data: { serviceId: 'service_1001' } },
      })
      .mockResolvedValueOnce({
        status: 200,
        data: { data: { serviceId: 'service_1001', visible: true } },
      })
      .mockResolvedValueOnce({
        status: 200,
        data: { data: { deleted: true } },
      });

    const { AdminServicesService } = await import('./admin-services.service');
    const service = new AdminServicesService();
    const user = { role: 'admin', userId: 'admin_1' } as AuthUser;

    await service.list({ serviceName: '搓蛋', categoryId: 'svc_1001', visible: 'false' }, user);
    await service.detail('service_1001', user);
    await service.create({ serviceName: '搓蛋' }, user);
    await service.update('service_1001', { visible: true }, user);
    await service.delete('service_1001', user);

    expect(request).toHaveBeenNthCalledWith(
      1,
      expect.objectContaining({
        method: 'GET',
        url: 'http://evaluation.local/admin/services',
        params: {
          serviceName: '搓蛋',
          categoryId: 'svc_1001',
          visible: 'false',
        },
      }),
    );
    expect(request).toHaveBeenNthCalledWith(
      2,
      expect.objectContaining({
        method: 'GET',
        url: 'http://evaluation.local/admin/services/service_1001',
      }),
    );
    expect(request).toHaveBeenNthCalledWith(
      3,
      expect.objectContaining({
        method: 'POST',
        url: 'http://evaluation.local/admin/services',
      }),
    );
    expect(request).toHaveBeenNthCalledWith(
      4,
      expect.objectContaining({
        method: 'PATCH',
        url: 'http://evaluation.local/admin/services/service_1001',
      }),
    );
    expect(request).toHaveBeenNthCalledWith(
      5,
      expect.objectContaining({
        method: 'DELETE',
        url: 'http://evaluation.local/admin/services/service_1001',
      }),
    );
  });

  it('omits blank query filters before forwarding service list requests', async () => {
    request.mockResolvedValueOnce({
      status: 200,
      data: { data: { services: [] } },
    });

    const { AdminServicesService } = await import('./admin-services.service');
    const service = new AdminServicesService();
    const user = { role: 'admin', userId: 'admin_1' } as AuthUser;

    await service.list({ serviceName: '', categoryId: '  ', visible: '' }, user);

    expect(request).toHaveBeenCalledWith(
      expect.objectContaining({
        params: {},
      }),
    );
  });

  it('uses the downstream message when evaluation-service rejects a service request', async () => {
    request.mockResolvedValueOnce({
      status: 400,
      data: {
        data: null,
        message: 'visible must be one of the following values: true, false',
      },
    });

    const { AdminServicesService } = await import('./admin-services.service');
    const service = new AdminServicesService();
    const user = { role: 'admin', userId: 'admin_1' } as AuthUser;

    await expect(service.list({ visible: '' }, user)).rejects.toThrow(
      new BadGatewayException('visible must be one of the following values: true, false'),
    );
  });
});
