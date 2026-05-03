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

describe('AdminTaskListingsService', () => {
  it('forwards task-listing queries to evaluation-service', async () => {
    process.env.EVALUATION_SERVICE_URL = 'http://evaluation.local';
    process.env.INTERNAL_TOKEN = 'internal-token';
    request.mockResolvedValue({
      status: 200,
      data: { data: [{ taskId: 'tsk_1001' }] },
    });

    const { AdminTaskListingsService } = await import('./admin-task-listings.service');
    const service = new AdminTaskListingsService();
    const user = { role: 'admin', userId: 'admin_1' } as AuthUser;

    await service.list(
      {
        publishedFrom: '2026-03-31 00:00:00',
        publishedTo: '2026-03-31 23:59:59',
        taskType: 'grab',
        title: '123',
        userKeyword: 'Ryan',
      },
      user,
    );

    expect(request).toHaveBeenCalledWith(
      expect.objectContaining({
        method: 'GET',
        url: 'http://evaluation.local/admin/tasks/listings',
        params: {
          publishedFrom: '2026-03-31 00:00:00',
          publishedTo: '2026-03-31 23:59:59',
          taskType: 'grab',
          title: '123',
          userKeyword: 'Ryan',
        },
      }),
    );
  });
});
