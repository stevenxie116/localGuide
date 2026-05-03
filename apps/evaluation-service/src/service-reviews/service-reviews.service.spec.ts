import { describe, expect, it, jest } from '@jest/globals';

import type { ServiceReview } from './service-review.entity';
import type { ServiceReviewsRepository } from './service-reviews.repository';
import { ServiceReviewsService } from './service-reviews.service';

const baseReview: ServiceReview = {
  reviewId: 'sr_1001',
  order: {
    orderId: 'o_1001',
    orderNo: '202604280001',
    serviceName: 'KTV酒吧',
    serviceImage: '',
    servicePrice: 288,
    durationMinutes: 120,
    quantity: 1,
    orderedAt: '2026-04-28 17:17:15',
  },
  escort: {
    escortId: 'e_1001',
    nickname: '晨晨',
    avatar: '',
    gender: 'female',
    age: 24,
  },
  user: {
    userId: 'u_1001',
    nickname: 'doctor',
    avatar: '',
    gender: 'male',
  },
  tags: ['很温柔'],
  content: '服务不错',
  score: 5,
  reviewType: 'user_to_escort',
  auditStatus: 'pending',
  virtual: false,
  rejectReason: '',
  createdAt: '2026-04-28 18:00:00',
  updatedAt: '2026-04-28 18:00:00',
};

function createRepositoryMock(rows: ServiceReview[]) {
  return {
    createVirtual: jest
      .fn<() => Promise<ServiceReview>>()
      .mockResolvedValue(rows[0] as ServiceReview),
    deleteByReviewId: jest.fn<() => Promise<boolean>>().mockResolvedValue(true),
    findForAdmin: jest.fn<() => Promise<ServiceReview[]>>().mockResolvedValue(rows),
    updateAuditStatus: jest.fn<() => Promise<ServiceReview | null>>().mockResolvedValue({
      ...(rows[0] as ServiceReview),
      auditStatus: 'approved',
    }),
  } as unknown as jest.Mocked<ServiceReviewsRepository>;
}

describe('ServiceReviewsService', () => {
  it('returns review rows and status tab counts from MongoDB repository data', async () => {
    const repository = createRepositoryMock([baseReview]);
    const service = new ServiceReviewsService(repository);

    const result = await service.adminOverview({ auditStatus: 'pending' });

    expect(repository.findForAdmin).toHaveBeenCalledWith({
      escortKeyword: undefined,
      reviewType: undefined,
      userKeyword: undefined,
    });
    expect(result.statusTabs).toEqual([
      { status: '', label: '全部', count: 1 },
      { status: 'pending', label: '待审核', count: 1 },
      { status: 'approved', label: '已通过', count: 0 },
      { status: 'rejected', label: '已驳回', count: 0 },
    ]);
    expect(result.reviews[0]?.reviewId).toBe('sr_1001');
  });

  it('creates virtual reviews with pending audit status', async () => {
    const repository = createRepositoryMock([baseReview]);
    const service = new ServiceReviewsService(repository);

    await service.createVirtual({
      content: '服务专业',
      escortName: '晨晨',
      orderNo: '202604280001',
      reviewType: 'user_to_escort',
      score: 5,
      serviceName: 'KTV酒吧',
      tags: ['很温柔'],
      userName: 'doctor',
    });

    expect(repository.createVirtual).toHaveBeenCalledWith(
      expect.objectContaining({
        auditStatus: 'pending',
        content: '服务专业',
        reviewType: 'user_to_escort',
        virtual: true,
      }),
    );
  });

  it('updates audit status and deletes by review id', async () => {
    const repository = createRepositoryMock([baseReview]);
    const service = new ServiceReviewsService(repository);

    const audited = await service.audit('sr_1001', { auditStatus: 'approved' });
    const deleted = await service.delete('sr_1001');

    expect(repository.updateAuditStatus).toHaveBeenCalledWith('sr_1001', {
      auditStatus: 'approved',
      rejectReason: '',
    });
    expect(repository.deleteByReviewId).toHaveBeenCalledWith('sr_1001');
    expect(audited.auditStatus).toBe('approved');
    expect(deleted).toEqual({ deleted: true });
  });
});
