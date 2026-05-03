import { describe, expect, it, jest } from '@jest/globals';

import type { RechargeRecord } from './recharge-record.entity';
import type { RechargeRecordsRepository } from './recharge-records.repository';
import { RechargeRecordsService } from './recharge-records.service';

const baseRecord: RechargeRecord = {
  rechargeRecordId: 'rcd_1001',
  user: {
    userId: 'u_1001',
    nickname: '陆子野',
    avatar: '',
    gender: 'male',
  },
  rechargeNo: '202604160529408141',
  rechargeAmount: 2000,
  giftAmount: 300,
  paymentMethod: 'wechat',
  paymentStatus: 'unpaid',
  packageName: '充2000送300',
  systemRemark: '充值套餐：充2000送300',
  submittedAt: '2026-04-16 05:29:40',
  paidAt: '',
  thirdPartyTradeNo: '',
  createdAt: '2026-04-16 05:29:40',
  updatedAt: '2026-04-16 05:29:40',
};

function createRepositoryMock(rows: RechargeRecord[]) {
  return {
    findForAdmin: jest.fn<() => Promise<RechargeRecord[]>>().mockResolvedValue(rows),
  } as unknown as jest.Mocked<RechargeRecordsRepository>;
}

describe('RechargeRecordsService', () => {
  it('returns recharge records filtered by recharge no, user, payment method/status and submitted range', async () => {
    const repository = createRepositoryMock([baseRecord]);
    const service = new RechargeRecordsService(repository);

    const result = await service.list({
      paymentMethod: 'wechat',
      paymentStatus: 'unpaid',
      rechargeNo: '20260416',
      submittedFrom: '2026-04-01 00:00:00',
      submittedTo: '2026-04-30 23:59:59',
      userKeyword: '陆子野',
    });

    expect(repository.findForAdmin).toHaveBeenCalledWith({
      paymentMethod: 'wechat',
      paymentStatus: 'unpaid',
      rechargeNo: '20260416',
      submittedFrom: '2026-04-01 00:00:00',
      submittedTo: '2026-04-30 23:59:59',
      userKeyword: '陆子野',
    });
    expect(result[0]?.rechargeRecordId).toBe('rcd_1001');
  });
});
