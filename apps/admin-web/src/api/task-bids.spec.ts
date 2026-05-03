import { beforeEach, describe, expect, it, vi } from 'vitest';

const get = vi.fn();
const patch = vi.fn();

vi.mock('./http', () => ({
  http: {
    get,
    patch,
  },
}));

describe('task bids api', () => {
  beforeEach(() => {
    get.mockReset();
    patch.mockReset();
  });

  it('fetches task bids from the task admin endpoint', async () => {
    get.mockResolvedValue({
      data: {
        data: [{ bidId: 'bid_1001' }],
      },
    });

    const { fetchTaskBids } = await import('./task-bids');
    const result = await fetchTaskBids({
      auditStatus: 'pending',
      bidFrom: '2025-10-14 00:00:00',
      bidTo: '2025-10-14 23:59:59',
      taskId: 'tsk_1002',
    });

    expect(get).toHaveBeenCalledWith('/admin/tasks/bids', {
      params: {
        auditStatus: 'pending',
        bidFrom: '2025-10-14 00:00:00',
        bidTo: '2025-10-14 23:59:59',
        taskId: 'tsk_1002',
      },
    });
    expect(result[0]?.bidId).toBe('bid_1001');
  });

  it('audits task bids', async () => {
    patch.mockResolvedValue({ data: { data: { bidId: 'bid_1001', auditStatus: 'approved' } } });

    const { auditTaskBid } = await import('./task-bids');
    const result = await auditTaskBid('bid_1001', { auditStatus: 'approved' });

    expect(patch).toHaveBeenCalledWith('/admin/tasks/bids/bid_1001/audit', {
      auditStatus: 'approved',
    });
    expect(result.auditStatus).toBe('approved');
  });
});
