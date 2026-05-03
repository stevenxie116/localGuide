import { describe, expect, it, jest } from '@jest/globals';

import type { TaskBid } from './task-bid.entity';
import type { TaskBidsRepository } from './task-bids.repository';
import { TaskBidsService } from './task-bids.service';

const baseBid: TaskBid = {
  bidId: 'bid_1001',
  task: {
    taskId: 'tsk_1002',
    title: '七彩云南万圣节',
  },
  escort: {
    escortId: 'e_1001',
    nickname: '杨女士',
    avatar: '',
    gender: 'female',
  },
  publisher: {
    userId: 'u_1001',
    nickname: '哈利波特',
    avatar: '',
    gender: 'male',
  },
  introduction: '擅长提供情绪价值，七彩云南的万圣节每年都去，能让老板少走弯路，玩的开心',
  photos: ['https://example.com/bid-1.jpg'],
  bidAt: '2025-10-14 14:55:20',
  auditStatus: 'approved',
  auditedAt: '2025-10-14 14:55:41',
  rejectReason: '',
  createdAt: '2025-10-14 14:55:20',
  updatedAt: '2025-10-14 14:55:41',
};

function createRepositoryMock(rows: TaskBid[]) {
  return {
    findForAdmin: jest.fn<() => Promise<TaskBid[]>>().mockResolvedValue(rows),
    updateAuditStatus: jest.fn<() => Promise<TaskBid | null>>().mockResolvedValue({
      ...(rows[0] as TaskBid),
      auditStatus: 'approved',
      auditedAt: '2025-10-14 14:55:41',
    }),
  } as unknown as jest.Mocked<TaskBidsRepository>;
}

describe('TaskBidsService', () => {
  it('returns task bids filtered by status, time range and task id', async () => {
    const repository = createRepositoryMock([baseBid]);
    const service = new TaskBidsService(repository);

    const result = await service.list({
      auditStatus: 'pending',
      bidFrom: '2025-10-14 00:00:00',
      bidTo: '2025-10-14 23:59:59',
      taskId: 'tsk_1002',
    });

    expect(repository.findForAdmin).toHaveBeenCalledWith({
      auditStatus: 'pending',
      bidFrom: '2025-10-14 00:00:00',
      bidTo: '2025-10-14 23:59:59',
      taskId: 'tsk_1002',
    });
    expect(result[0]?.bidId).toBe('bid_1001');
  });

  it('updates task bid audit status', async () => {
    const repository = createRepositoryMock([baseBid]);
    const service = new TaskBidsService(repository);

    const result = await service.audit('bid_1001', { auditStatus: 'approved' });

    expect(repository.updateAuditStatus).toHaveBeenCalledWith('bid_1001', {
      auditStatus: 'approved',
      rejectReason: '',
    });
    expect(result.auditStatus).toBe('approved');
  });
});
