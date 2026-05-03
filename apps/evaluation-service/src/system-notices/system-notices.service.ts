import { Injectable, NotFoundException } from '@nestjs/common';

import { CreateSystemNoticeRequestDto } from './dto/create-system-notice.request.dto';
import { SystemNoticeQueryDto } from './dto/system-notice-query.dto';
import { UpdateSystemNoticeRequestDto } from './dto/update-system-notice.request.dto';
import { SystemNotice } from './system-notice.entity';
import { SystemNoticesRepository } from './system-notices.repository';

export type SystemNoticeList = {
  notices: SystemNotice[];
};

function nowText(): string {
  return new Date().toISOString().slice(0, 19).replace('T', ' ');
}

function buildNoticeId(): string {
  return `sn_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
}

@Injectable()
export class SystemNoticesService {
  constructor(private readonly repository: SystemNoticesRepository) {}

  async adminList(query: SystemNoticeQueryDto): Promise<SystemNoticeList> {
    const notices = await this.repository.findForAdmin({
      title: query.title,
    });
    return { notices };
  }

  async create(input: CreateSystemNoticeRequestDto): Promise<SystemNotice> {
    const createdAt = nowText();
    return this.repository.createNotice({
      noticeId: buildNoticeId(),
      title: input.title,
      imageUrl: input.imageUrl ?? '',
      jumpUrl: input.jumpUrl ?? '',
      visible: input.visible,
      startAt: input.startAt ?? '',
      endAt: input.endAt ?? '',
      createdAt,
      updatedAt: createdAt,
    });
  }

  async update(noticeId: string, input: UpdateSystemNoticeRequestDto): Promise<SystemNotice> {
    const updated = await this.repository.updateByNoticeId(noticeId, input);
    if (!updated) throw new NotFoundException('System notice not found');
    return updated;
  }

  async delete(noticeId: string): Promise<{ deleted: true }> {
    const deleted = await this.repository.deleteByNoticeId(noticeId);
    if (!deleted) throw new NotFoundException('System notice not found');
    return { deleted: true };
  }
}
