import { Injectable, NotFoundException } from '@nestjs/common';

import { AuditDynamicPostRequestDto } from './dto/audit-dynamic-post.request.dto';
import { CreateVirtualDynamicPostRequestDto } from './dto/create-virtual-dynamic-post.request.dto';
import { DynamicPostQueryDto } from './dto/dynamic-post-query.dto';
import { ToggleRecommendDynamicPostRequestDto } from './dto/toggle-recommend-dynamic-post.request.dto';
import { DynamicPost, DynamicPostAuditStatus } from './dynamic-post.entity';
import { DynamicPostsRepository } from './dynamic-posts.repository';

export type DynamicPostOverview = {
  statusTabs: Array<{
    status: '' | DynamicPostAuditStatus;
    label: string;
    count: number;
  }>;
  posts: DynamicPost[];
};

function nowText(): string {
  return new Date().toISOString().slice(0, 19).replace('T', ' ');
}

function buildPostId(): string {
  return `dp_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
}

function statusTabs(rows: DynamicPost[]): DynamicPostOverview['statusTabs'] {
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
export class DynamicPostsService {
  constructor(private readonly repository: DynamicPostsRepository) {}

  async adminOverview(query: DynamicPostQueryDto): Promise<DynamicPostOverview> {
    const scopedRows = await this.repository.findForAdmin({
      auditStatus: query.auditStatus,
      dataType: query.dataType,
      dynamicType: query.dynamicType,
    });
    return {
      statusTabs: statusTabs(scopedRows),
      posts: scopedRows,
    };
  }

  async createVirtual(input: CreateVirtualDynamicPostRequestDto): Promise<DynamicPost> {
    const createdAt = nowText();
    return this.repository.createVirtual({
      postId: buildPostId(),
      author: {
        escortId: '',
        nickname: input.authorName,
        avatar: '',
        gender: 'female',
        age: 0,
      },
      content: input.content,
      mediaUrl: input.mediaUrl,
      coverUrl: input.coverUrl ?? '',
      longitude: input.longitude,
      latitude: input.latitude,
      address: input.address,
      viewCount: input.viewCount,
      likeCount: 0,
      recommended: false,
      dataType: input.dataType,
      auditStatus: 'pending',
      dynamicType: input.dynamicType,
      virtual: true,
      rejectReason: '',
      createdAt,
      updatedAt: createdAt,
    });
  }

  async audit(postId: string, input: AuditDynamicPostRequestDto): Promise<DynamicPost> {
    const updated = await this.repository.updateAuditStatus(postId, {
      auditStatus: input.auditStatus,
      rejectReason: input.rejectReason ?? '',
    });
    if (!updated) throw new NotFoundException('Dynamic post not found');
    return updated;
  }

  async toggleRecommend(
    postId: string,
    input: ToggleRecommendDynamicPostRequestDto,
  ): Promise<DynamicPost> {
    const updated = await this.repository.updateRecommend(postId, input.recommended);
    if (!updated) throw new NotFoundException('Dynamic post not found');
    return updated;
  }

  async delete(postId: string): Promise<{ deleted: true }> {
    const deleted = await this.repository.deleteByPostId(postId);
    if (!deleted) throw new NotFoundException('Dynamic post not found');
    return { deleted: true };
  }
}
