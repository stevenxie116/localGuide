import { beforeEach, describe, expect, it, vi } from 'vitest';

const get = vi.fn();

vi.mock('./http', () => ({
  http: {
    get,
  },
}));

describe('refund records api', () => {
  beforeEach(() => {
    get.mockReset();
  });

  it('fetches refund records from the finance admin endpoint', async () => {
    get.mockResolvedValue({
      data: {
        data: {
          records: [{ refundRecordId: 'rfd_1001' }],
          summary: {
            failedAmount: 2040,
            processingAmount: 1717,
            successAmount: 4366.4,
            totalAmount: 8496.4,
          },
          statusTabs: [{ status: '', label: '全部', count: 41 }],
        },
      },
    });

    const { fetchRefundRecords } = await import('./refund-records');
    const result = await fetchRefundRecords({
      orderType: 'service_order',
      recordedFrom: '2024-01-01 00:00:00',
      recordedTo: '2024-12-31 23:59:59',
      refundNo: '20241231',
      refundStatus: 'success',
      sourceOrderNo: '20241231',
      userKeyword: 'KTV娱乐设备小董',
    });

    expect(get).toHaveBeenCalledWith('/admin/finance/refund-records', {
      params: {
        orderType: 'service_order',
        recordedFrom: '2024-01-01 00:00:00',
        recordedTo: '2024-12-31 23:59:59',
        refundNo: '20241231',
        refundStatus: 'success',
        sourceOrderNo: '20241231',
        userKeyword: 'KTV娱乐设备小董',
      },
    });
    expect(result.records[0]?.refundRecordId).toBe('rfd_1001');
    expect(result.summary.totalAmount).toBe(8496.4);
  });
});
