import { Injectable, NotFoundException } from '@nestjs/common';

import { CreateServiceReviewTagRequestDto } from './dto/create-service-review-tag.request.dto';
import { ServiceReviewTagQueryDto } from './dto/service-review-tag-query.dto';
import { UpdateServiceReviewTagRequestDto } from './dto/update-service-review-tag.request.dto';
import { ServiceReviewTag } from './service-review-tag.entity';
import { ServiceReviewTagsRepository } from './service-review-tags.repository';

export type ServiceReviewTagList = {
  tags: ServiceReviewTag[];
};

function nowText(): string {
  return new Date().toISOString().slice(0, 19).replace('T', ' ');
}

function buildTagId(): string {
  return String(Date.now());
}

@Injectable()
export class ServiceReviewTagsService {
  constructor(private readonly repository: ServiceReviewTagsRepository) {}

  async adminList(query: ServiceReviewTagQueryDto): Promise<ServiceReviewTagList> {
    const tags = await this.repository.findForAdmin({
      tagName: query.tagName,
    });
    return { tags };
  }

  async create(input: CreateServiceReviewTagRequestDto): Promise<ServiceReviewTag> {
    const createdAt = nowText();
    return this.repository.createTag({
      tagId: buildTagId(),
      tagName: input.tagName,
      sort: input.sort,
      enabled: input.enabled,
      reviewType: input.reviewType,
      createdAt,
      updatedAt: '',
    });
  }

  async update(tagId: string, input: UpdateServiceReviewTagRequestDto): Promise<ServiceReviewTag> {
    const updated = await this.repository.updateByTagId(tagId, input);
    if (!updated) throw new NotFoundException('Service review tag not found');
    return updated;
  }

  async delete(tagId: string): Promise<{ deleted: true }> {
    const deleted = await this.repository.deleteByTagId(tagId);
    if (!deleted) throw new NotFoundException('Service review tag not found');
    return { deleted: true };
  }
}
