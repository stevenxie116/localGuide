import { Injectable, NotFoundException } from '@nestjs/common';

import { AuditServiceReviewRequestDto } from './dto/audit-service-review.request.dto';
import { CreateVirtualServiceReviewRequestDto } from './dto/create-virtual-service-review.request.dto';
import { ServiceReviewQueryDto } from './dto/service-review-query.dto';
import { ServiceReview, ServiceReviewAuditStatus } from './service-review.entity';
import { ServiceReviewsRepository } from './service-reviews.repository';

export type ServiceReviewOverview = {
  statusTabs: Array<{
    status: '' | ServiceReviewAuditStatus;
    label: string;
    count: number;
  }>;
  reviews: ServiceReview[];
};

function nowText(): string {
  return new Date().toISOString().slice(0, 19).replace('T', ' ');
}

function buildReviewId(): string {
  return `sr_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
}

function statusTabs(rows: ServiceReview[]): ServiceReviewOverview['statusTabs'] {
  return [
    { status: '', label: '全部', count: rows.length },
    {
      status: 'pending',
      label: '待审核',
      count: rows.filter((item) => item.auditStatus === 'pending').length,
    },
    {
      status: 'approved',
      label: '已通过',
      count: rows.filter((item) => item.auditStatus === 'approved').length,
    },
    {
      status: 'rejected',
      label: '已驳回',
      count: rows.filter((item) => item.auditStatus === 'rejected').length,
    },
  ];
}

@Injectable()
export class ServiceReviewsService {
  constructor(private readonly repository: ServiceReviewsRepository) {}

  async adminOverview(query: ServiceReviewQueryDto): Promise<ServiceReviewOverview> {
    const scopedRows = await this.repository.findForAdmin({
      escortKeyword: query.escortKeyword,
      reviewType: query.reviewType,
      userKeyword: query.userKeyword,
    });
    const reviews = query.auditStatus
      ? scopedRows.filter((item) => item.auditStatus === query.auditStatus)
      : scopedRows;

    return {
      statusTabs: statusTabs(scopedRows),
      reviews,
    };
  }

  async createVirtual(input: CreateVirtualServiceReviewRequestDto): Promise<ServiceReview> {
    const createdAt = nowText();
    return this.repository.createVirtual({
      reviewId: buildReviewId(),
      order: {
        orderId: input.orderNo,
        orderNo: input.orderNo,
        serviceName: input.serviceName,
        serviceImage: '',
        servicePrice: 0,
        durationMinutes: 60,
        quantity: 1,
        orderedAt: createdAt,
      },
      escort: {
        escortId: '',
        nickname: input.escortName,
        avatar: '',
        gender: input.reviewType === 'user_to_escort' ? 'female' : 'male',
        age: 0,
      },
      user: {
        userId: '',
        nickname: input.userName,
        avatar: '',
        gender: input.reviewType === 'user_to_escort' ? 'male' : 'female',
      },
      tags: input.tags ?? [],
      content: input.content,
      score: input.score,
      reviewType: input.reviewType,
      auditStatus: 'pending',
      virtual: true,
      rejectReason: '',
      createdAt,
      updatedAt: createdAt,
    });
  }

  async audit(reviewId: string, input: AuditServiceReviewRequestDto): Promise<ServiceReview> {
    const updated = await this.repository.updateAuditStatus(reviewId, {
      auditStatus: input.auditStatus,
      rejectReason: input.rejectReason ?? '',
    });
    if (!updated) throw new NotFoundException('Service review not found');
    return updated;
  }

  async delete(reviewId: string): Promise<{ deleted: true }> {
    const deleted = await this.repository.deleteByReviewId(reviewId);
    if (!deleted) throw new NotFoundException('Service review not found');
    return { deleted: true };
  }
}
