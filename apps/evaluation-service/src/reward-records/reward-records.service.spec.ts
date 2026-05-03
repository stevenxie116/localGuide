import { describe, expect, it, jest } from '@jest/globals';

import type { RewardRecord } from './reward-record.entity';
import type { RewardRecordsRepository } from './reward-records.repository';
import { RewardRecordsService } from './reward-records.service';

const firstRecord: RewardRecord = {
  rewardRecordId: 'rr_1001',
  rewardType: 'order_reward',
  rewardTypeLabel: '订单打赏',
  sourceOrderId: '15',
  sourceOrderNo: '202501131930390408',
  user: {
    userId: 'u_1001',
    nickname: 'YOLO',
    avatar: '',
    gender: 'male',
    phone: '13800001111',
  },
  escort: {
    escortId: 'e_1001',
    nickname: '田',
    avatar: '',
    gender: 'female',
    age: 24,
  },
  rewardAmount: 10,
  paymentMethod: 'balance',
  escortIncome: 10,
  escortAgentRate: 0,
  escortAgentIncome: 0,
  userAgentRate: 0,
  userAgentIncome: 0,
  platformRate: 0,
  platformIncome: 0,
  thirdPartyTradeNo: '',
  rewardedAt: '2025-01-13 20:07:59',
  createdAt: '2025-01-13 20:07:59',
  updatedAt: '2025-01-13 20:07:59',
};

const secondRecord: RewardRecord = {
  ...firstRecord,
  rewardRecordId: 'rr_1002',
  sourceOrderId: '14',
  sourceOrderNo: '202501111111111111',
  rewardedAt: '2025-01-11 20:07:59',
  createdAt: '2025-01-11 20:07:59',
  updatedAt: '2025-01-11 20:07:59',
};

function createRepositoryMock(rows: RewardRecord[]) {
  return {
    findForAdmin: jest.fn<() => Promise<RewardRecord[]>>().mockResolvedValue(rows),
  } as unknown as jest.Mocked<RewardRecordsRepository>;
}

describe('RewardRecordsService', () => {
  it('forwards reward-record query filters and returns descending reward rows', async () => {
    const repository = createRepositoryMock([firstRecord, secondRecord]);
    const service = new RewardRecordsService(repository);

    const result = await service.list({
      escortKeyword: '田',
      rewardedFrom: '2025-01-13 00:00:00',
      rewardedTo: '2025-01-13 23:59:59',
      sourceOrderNo: '20250113',
      userKeyword: 'YOLO',
    });

    expect(repository.findForAdmin).toHaveBeenCalledWith({
      escortKeyword: '田',
      rewardedFrom: '2025-01-13 00:00:00',
      rewardedTo: '2025-01-13 23:59:59',
      sourceOrderNo: '20250113',
      userKeyword: 'YOLO',
    });
    expect(result[0]?.rewardRecordId).toBe('rr_1001');
    expect(result[1]?.rewardRecordId).toBe('rr_1002');
  });
});
