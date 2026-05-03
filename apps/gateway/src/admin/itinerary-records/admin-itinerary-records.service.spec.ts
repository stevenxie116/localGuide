import { AuthUser } from '@helpplay/auth';
import { describe, expect, it, jest } from '@jest/globals';

const request = jest.fn<
  () => Promise<{
    status: number;
    data: {
      data: Array<{ itineraryRecordId: string }>;
    };
  }>
>();

jest.mock('axios', () => ({
  __esModule: true,
  default: {
    request,
  },
}));

describe('AdminItineraryRecordsService', () => {
  it('forwards admin itinerary-record queries to evaluation-service', async () => {
    process.env.EVALUATION_SERVICE_URL = 'http://evaluation.local';
    process.env.INTERNAL_TOKEN = 'internal-token';
    request.mockResolvedValue({
      status: 200,
      data: {
        data: [{ itineraryRecordId: 'ir_1001' }],
      },
    });

    const { AdminItineraryRecordsService } = await import('./admin-itinerary-records.service');
    const service = new AdminItineraryRecordsService();
    const user = { role: 'admin', userId: 'admin_1' } as AuthUser;

    const result = await service.list(
      {
        escortKeyword: '陈晨12',
        orderNo: '20260422',
      },
      user,
    );

    expect(request).toHaveBeenCalledWith(
      expect.objectContaining({
        method: 'GET',
        url: 'http://evaluation.local/admin/itinerary-records',
        params: {
          escortKeyword: '陈晨12',
          orderNo: '20260422',
        },
        headers: expect.objectContaining({
          'x-internal-token': 'internal-token',
          'x-user-id': 'admin_1',
          'x-user-role': 'admin',
        }),
      }),
    );
    expect(result).toEqual([{ itineraryRecordId: 'ir_1001' }]);
  });
});
