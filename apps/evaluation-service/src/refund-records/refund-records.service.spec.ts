import { describe, expect, it, jest } from '@jest/globals';

import type { RefundRecord } from './refund-record.entity';
import type { RefundRecordsRepository } from './refund-records.repository';
import { RefundRecordsService } from './refund-records.service';

const baseRecord: RefundRecord = {
  refundRecordId: 'rfd_1001',
  refundNo: '202412310101455683',
  sourceOrderNo: '202412310022516247',
  user: {
    userId: 'u_1001',
    nickname: 'KTV娱乐设备小董',
    avatar: '',
    gender: 'male',
  },
  refundAmount: 526,
  orderType: 'service_order',
  refundType: 'user_cancel',
  refundStatus: 'success',
  refundReason: '',
  recordedAt: '2024-12-31 01:01:45',
  logs: [
    {
      flowNo: '202412310101454047',
      operatorName: '系统',
      recordedAt: '2024-12-31 01:01:45',
      refundAmount: 597.42,
      refundStatus: 'failed',
    },
  ],
  createdAt: '2024-12-31 01:01:45',
  updatedAt: '2024-12-31 01:01:45',
};

function createRepositoryMock(rows: RefundRecord[]) {
  return {
    findForAdmin: jest.fn<() => Promise<RefundRecord[]>>().mockResolvedValue(rows),
  } as unknown as jest.Mocked<RefundRecordsRepository>;
}

describe('RefundRecordsService', () => {
  it('returns filtered refund records with summary and tabs', async () => {
    const repository = createRepositoryMock([baseRecord]);
    const service = new RefundRecordsService(repository);

    const result = await service.list({
      orderType: 'service_order',
      recordedFrom: '2024-01-01 00:00:00',
      recordedTo: '2024-12-31 23:59:59',
      refundNo: '20241231',
      refundStatus: 'success',
      sourceOrderNo: '20241231',
      userKeyword: 'KTV娱乐设备小董',
    });

    expect(repository.findForAdmin).toHaveBeenCalledWith({
      orderType: 'service_order',
      recordedFrom: '2024-01-01 00:00:00',
      recordedTo: '2024-12-31 23:59:59',
      refundNo: '20241231',
      refundStatus: 'success',
      sourceOrderNo: '20241231',
      userKeyword: 'KTV娱乐设备小董',
    });
    expect(result.records[0]?.refundRecordId).toBe('rfd_1001');
    expect(result.summary.totalAmount).toBe(526);
    expect(result.statusTabs[0]?.count).toBe(1);
  });
});
