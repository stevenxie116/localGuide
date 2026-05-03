import { beforeEach, describe, expect, it, vi } from 'vitest';

const get = vi.fn();

vi.mock('./http', () => ({
  http: {
    get,
  },
}));

describe('recharge records api', () => {
  beforeEach(() => {
    get.mockReset();
  });

  it('fetches recharge records from the finance admin endpoint', async () => {
    get.mockResolvedValue({
      data: {
        data: [{ rechargeRecordId: 'rcd_1001' }],
      },
    });

    const { fetchRechargeRecords } = await import('./recharge-records');
    const result = await fetchRechargeRecords({
      paymentMethod: 'wechat',
      paymentStatus: 'unpaid',
      rechargeNo: '20260416',
      submittedFrom: '2026-04-01 00:00:00',
      submittedTo: '2026-04-30 23:59:59',
      userKeyword: '陆子野',
    });

    expect(get).toHaveBeenCalledWith('/admin/finance/recharge-records', {
      params: {
        paymentMethod: 'wechat',
        paymentStatus: 'unpaid',
        rechargeNo: '20260416',
        submittedFrom: '2026-04-01 00:00:00',
        submittedTo: '2026-04-30 23:59:59',
        userKeyword: '陆子野',
      },
    });
    expect(result[0]?.rechargeRecordId).toBe('rcd_1001');
  });
});
