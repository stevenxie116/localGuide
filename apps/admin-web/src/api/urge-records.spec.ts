import { beforeEach, describe, expect, it, vi } from 'vitest';

const get = vi.fn();

vi.mock('./http', () => ({
  http: {
    get,
  },
}));

describe('urge records api', () => {
  beforeEach(() => {
    get.mockReset();
  });

  it('fetches urge records from the order admin endpoint', async () => {
    get.mockResolvedValue({
      data: {
        data: [
          {
            urgeRecordId: 'ur_1001',
            orderId: '2125',
            orderNo: '202504092211126075',
          },
        ],
      },
    });

    const { fetchUrgeRecords } = await import('./urge-records');
    const result = await fetchUrgeRecords({ orderNo: '20250409' });

    expect(get).toHaveBeenCalledWith('/admin/orders/urge-records', {
      params: { orderNo: '20250409' },
    });
    expect(result[0]?.urgeRecordId).toBe('ur_1001');
  });
});
