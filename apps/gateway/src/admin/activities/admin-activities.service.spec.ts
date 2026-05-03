import { AuthUser } from '@helpplay/auth';
import { describe, expect, it, jest } from '@jest/globals';

const request = jest.fn<
  () => Promise<{
    status: number;
    data: {
      data: unknown;
    };
  }>
>();

jest.mock('axios', () => ({
  __esModule: true,
  default: {
    request,
  },
}));

describe('AdminActivitiesService', () => {
  it('forwards activity CRUD operations to evaluation-service', async () => {
    process.env.EVALUATION_SERVICE_URL = 'http://evaluation.local';
    process.env.INTERNAL_TOKEN = 'internal-token';
    request
      .mockResolvedValueOnce({
        status: 200,
        data: { data: { activities: [{ activityId: 'activity_1001' }] } },
      })
      .mockResolvedValueOnce({
        status: 200,
        data: { data: { activityId: 'activity_1001' } },
      })
      .mockResolvedValueOnce({
        status: 200,
        data: { data: { activityId: 'activity_1001', displayStatus: false } },
      })
      .mockResolvedValueOnce({
        status: 200,
        data: { data: { deleted: true } },
      });

    const { AdminActivitiesService } = await import('./admin-activities.service');
    const service = new AdminActivitiesService();
    const user = { role: 'admin', userId: 'admin_1' } as AuthUser;

    await service.list({ title: '单身交流', categoryId: 'act_1001', auditStatus: 'pending' }, user);
    await service.create({ title: '单身交流局', categoryId: 'act_1001' }, user);
    await service.update('activity_1001', { displayStatus: false }, user);
    await service.delete('activity_1001', user);

    expect(request).toHaveBeenNthCalledWith(
      1,
      expect.objectContaining({
        method: 'GET',
        url: 'http://evaluation.local/admin/activities',
        params: {
          title: '单身交流',
          categoryId: 'act_1001',
          auditStatus: 'pending',
        },
      }),
    );
    expect(request).toHaveBeenNthCalledWith(
      2,
      expect.objectContaining({
        method: 'POST',
        url: 'http://evaluation.local/admin/activities',
      }),
    );
    expect(request).toHaveBeenNthCalledWith(
      3,
      expect.objectContaining({
        method: 'PATCH',
        url: 'http://evaluation.local/admin/activities/activity_1001',
      }),
    );
    expect(request).toHaveBeenNthCalledWith(
      4,
      expect.objectContaining({
        method: 'DELETE',
        url: 'http://evaluation.local/admin/activities/activity_1001',
      }),
    );
  });
});
