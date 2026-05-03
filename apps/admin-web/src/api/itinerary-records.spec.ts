import { beforeEach, describe, expect, it, vi } from 'vitest';

const get = vi.fn();

vi.mock('./http', () => ({
  http: {
    get,
  },
}));

describe('itinerary records api', () => {
  beforeEach(() => {
    get.mockReset();
  });

  it('fetches itinerary records from the order admin endpoint', async () => {
    get.mockResolvedValue({
      data: {
        data: [
          {
            itineraryRecordId: 'ir_1001',
            orderNo: '202604221542170803',
            distanceKm: 0.2,
          },
        ],
      },
    });

    const { fetchItineraryRecords } = await import('./itinerary-records');
    const result = await fetchItineraryRecords({
      escortKeyword: '陈晨12',
      orderNo: '20260422',
    });

    expect(get).toHaveBeenCalledWith('/admin/orders/itinerary-records', {
      params: {
        escortKeyword: '陈晨12',
        orderNo: '20260422',
      },
    });
    expect(result[0]?.itineraryRecordId).toBe('ir_1001');
  });
});
