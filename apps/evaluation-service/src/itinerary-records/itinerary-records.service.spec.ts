import { describe, expect, it, jest } from '@jest/globals';

import type { ItineraryRecord } from './itinerary-record.entity';
import type { ItineraryRecordsRepository } from './itinerary-records.repository';
import { ItineraryRecordsService } from './itinerary-records.service';

const firstRecord: ItineraryRecord = {
  itineraryRecordId: 'ir_1001',
  orderId: '2236',
  orderNo: '202604221542170803',
  user: {
    userId: 'u_1001',
    nickname: '北热',
    avatar: '',
    gender: 'female',
  },
  destination: {
    phone: '18288888907',
    address: '官渡购物广场/云南省昆明市呈贡区道路北路与春融街交汇处',
    entrance: '春融街地铁站A口',
    longitude: 102.82329,
    latitude: 24.884406,
  },
  escort: {
    escortId: 'e_1001',
    nickname: '陈晨12',
    avatar: '',
    gender: 'male',
    age: 30,
  },
  escortAddress: {
    phone: '18788888495',
    address: '昆明市呈贡区政府(道路北路东)',
    longitude: 102.824766,
    latitude: 24.884495,
  },
  vehicleFee: 0,
  distanceKm: 0.2,
  acceptedAt: '2026-04-22 15:43:44',
  departedAt: '2026-04-22 15:44:19',
  arrivedAt: '2026-04-22 15:44:59',
  serviceStartedAt: '2026-04-22 15:45:21',
  createdAt: '2026-04-22 15:43:44',
  updatedAt: '2026-04-22 15:45:21',
};

const secondRecord: ItineraryRecord = {
  ...firstRecord,
  itineraryRecordId: 'ir_1002',
  orderId: '2235',
  orderNo: '202604211739248451',
  acceptedAt: '2026-04-21 17:39:35',
  departedAt: '2026-04-21 17:39:44',
  arrivedAt: '2026-04-21 17:42:04',
  serviceStartedAt: '2026-04-21 17:42:12',
  createdAt: '2026-04-21 17:39:35',
  updatedAt: '2026-04-21 17:42:12',
};

function createRepositoryMock(rows: ItineraryRecord[]) {
  return {
    findForAdmin: jest.fn<() => Promise<ItineraryRecord[]>>().mockResolvedValue(rows),
  } as unknown as jest.Mocked<ItineraryRecordsRepository>;
}

describe('ItineraryRecordsService', () => {
  it('forwards itinerary query filters and returns rows sorted by accepted time descending', async () => {
    const repository = createRepositoryMock([firstRecord, secondRecord]);
    const service = new ItineraryRecordsService(repository);

    const result = await service.list({
      escortKeyword: '陈晨12',
      orderNo: '20260422',
    });

    expect(repository.findForAdmin).toHaveBeenCalledWith({
      escortKeyword: '陈晨12',
      orderNo: '20260422',
    });
    expect(result[0]?.itineraryRecordId).toBe('ir_1001');
    expect(result[1]?.itineraryRecordId).toBe('ir_1002');
  });
});
