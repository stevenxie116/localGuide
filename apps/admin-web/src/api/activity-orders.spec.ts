import { beforeEach, describe, expect, it, vi } from 'vitest';

const get = vi.fn();

vi.mock('./http', () => ({
  http: {
    get,
  },
}));

describe('activity orders api', () => {
  beforeEach(() => {
    get.mockReset();
  });

  it('fetches activity order overview from the admin endpoint', async () => {
    get.mockResolvedValue({
      data: {
        data: {
          statusTabs: [{ status: '', label: '全部' }],
          orders: [{ orderNo: '202505261425569537' }],
        },
      },
    });

    const { fetchActivityOrderOverview } = await import('./activity-orders');
    const result = await fetchActivityOrderOverview();

    expect(get).toHaveBeenCalledWith('/admin/activity-orders/overview');
    expect(result.orders).toHaveLength(1);
    expect(result.orders[0]?.orderNo).toBe('202505261425569537');
  });
});
