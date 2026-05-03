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

describe('AdminTaskBidsService', () => {
  it('forwards list and audit operations to evaluation-service', async () => {
    process.env.EVALUATION_SERVICE_URL = 'http://evaluation.local';
    process.env.INTERNAL_TOKEN = 'internal-token';
    request
      .mockResolvedValueOnce({
        status: 200,
        data: { data: [{ bidId: 'bid_1001' }] },
      })
      .mockResolvedValueOnce({
        status: 200,
        data: { data: { bidId: 'bid_1001', auditStatus: 'approved' } },
      });

    const { AdminTaskBidsService } = await import('./admin-task-bids.service');
    const service = new AdminTaskBidsService();
    const user = { role: 'admin', userId: 'admin_1' } as AuthUser;

    await service.list(
      {
        auditStatus: 'pending',
        bidFrom: '2025-10-14 00:00:00',
        bidTo: '2025-10-14 23:59:59',
        taskId: 'tsk_1002',
      },
      user,
    );
    await service.audit('bid_1001', { auditStatus: 'approved' }, user);

    expect(request).toHaveBeenNthCalledWith(
      1,
      expect.objectContaining({
        method: 'GET',
        url: 'http://evaluation.local/admin/tasks/bids',
        params: {
          auditStatus: 'pending',
          bidFrom: '2025-10-14 00:00:00',
          bidTo: '2025-10-14 23:59:59',
          taskId: 'tsk_1002',
        },
      }),
    );
    expect(request).toHaveBeenNthCalledWith(
      2,
      expect.objectContaining({
        method: 'PATCH',
        url: 'http://evaluation.local/admin/tasks/bids/bid_1001/audit',
      }),
    );
  });
});
