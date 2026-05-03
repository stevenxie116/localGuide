import { beforeEach, describe, expect, it, vi } from 'vitest';

const get = vi.fn();

vi.mock('./http', () => ({
  http: {
    get,
  },
}));

describe('reward records api', () => {
  beforeEach(() => {
    get.mockReset();
  });

  it('fetches reward records from the order admin endpoint', async () => {
    get.mockResolvedValue({
      data: {
        data: [
          {
            rewardRecordId: 'rr_1001',
            sourceOrderNo: '202501131930390408',
            rewardAmount: 10,
          },
        ],
      },
    });

    const { fetchRewardRecords } = await import('./reward-records');
    const result = await fetchRewardRecords({
      escortKeyword: '田',
      rewardedFrom: '2025-01-13 00:00:00',
      rewardedTo: '2025-01-13 23:59:59',
      sourceOrderNo: '20250113',
      userKeyword: 'YOLO',
    });

    expect(get).toHaveBeenCalledWith('/admin/orders/reward-records', {
      params: {
        escortKeyword: '田',
        rewardedFrom: '2025-01-13 00:00:00',
        rewardedTo: '2025-01-13 23:59:59',
        sourceOrderNo: '20250113',
        userKeyword: 'YOLO',
      },
    });
    expect(result[0]?.rewardRecordId).toBe('rr_1001');
  });
});
