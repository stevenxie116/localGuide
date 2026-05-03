import { describe, expect, it, jest } from '@jest/globals';

import type { UrgeRecord } from './urge-record.entity';
import type { UrgeRecordsRepository } from './urge-records.repository';
import { UrgeRecordsService } from './urge-records.service';

const firstRecord: UrgeRecord = {
  urgeRecordId: 'ur_1001',
  orderId: '2125',
  orderNo: '202504092211126075',
  user: {
    userId: 'u_1001',
    nickname: '蔡磊',
    avatar: '',
    gender: 'male',
  },
  escort: {
    escortId: 'e_1001',
    nickname: '席怡',
    avatar: '',
    gender: 'female',
    age: 24,
  },
  scheduledAt: '2025-04-09 23:00:00',
  urgedAt: '2025-04-09 22:36:03',
  createdAt: '2025-04-09 22:36:03',
  updatedAt: '2025-04-09 22:36:03',
};

const secondRecord: UrgeRecord = {
  ...firstRecord,
  urgeRecordId: 'ur_1002',
  orderId: '2124',
  orderNo: '202504021600448326',
  urgedAt: '2025-04-02 16:05:47',
  createdAt: '2025-04-02 16:05:47',
  updatedAt: '2025-04-02 16:05:47',
};

function createRepositoryMock(rows: UrgeRecord[]) {
  return {
    findForAdmin: jest.fn<() => Promise<UrgeRecord[]>>().mockResolvedValue(rows),
  } as unknown as jest.Mocked<UrgeRecordsRepository>;
}

describe('UrgeRecordsService', () => {
  it('returns urge records filtered by order number in descending urge time order', async () => {
    const repository = createRepositoryMock([firstRecord, secondRecord]);
    const service = new UrgeRecordsService(repository);

    const result = await service.list({ orderNo: '20250409' });

    expect(repository.findForAdmin).toHaveBeenCalledWith({
      orderNo: '20250409',
    });
    expect(result[0]?.urgeRecordId).toBe('ur_1001');
    expect(result[1]?.urgeRecordId).toBe('ur_1002');
  });
});
