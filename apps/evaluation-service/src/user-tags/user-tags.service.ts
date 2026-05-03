import { Injectable, NotFoundException } from '@nestjs/common';

import { CreateUserTagRequestDto } from './dto/create-user-tag.request.dto';
import { UserTagQueryDto } from './dto/service-user-tag-query.dto';
import { UpdateUserTagRequestDto } from './dto/update-user-tag.request.dto';
import { UserTag } from './user-tag.entity';
import { UserTagsRepository } from './user-tags.repository';

export type UserTagList = {
  tags: UserTag[];
};

function nowText(): string {
  return new Date().toISOString().slice(0, 19).replace('T', ' ');
}

function buildTagId(): string {
  return `ut_${Date.now()}`;
}

@Injectable()
export class UserTagsService {
  constructor(private readonly repository: UserTagsRepository) {}

  async adminList(query: UserTagQueryDto): Promise<UserTagList> {
    const tags = await this.repository.findForAdmin({
      tagName: query.tagName,
    });
    return { tags };
  }

  async create(input: CreateUserTagRequestDto): Promise<UserTag> {
    const createdAt = nowText();
    return this.repository.createTag({
      tagId: buildTagId(),
      tagName: input.tagName.trim(),
      description: input.description.trim(),
      tagScore: input.tagScore,
      createdAt,
      updatedAt: '',
    });
  }

  async update(tagId: string, input: UpdateUserTagRequestDto): Promise<UserTag> {
    const patch: UpdateUserTagRequestDto = {};

    if (input.tagName !== undefined) {
      patch.tagName = input.tagName.trim();
    }
    if (input.description !== undefined) {
      patch.description = input.description.trim();
    }
    if (input.tagScore !== undefined) {
      patch.tagScore = input.tagScore;
    }

    const updated = await this.repository.updateByTagId(tagId, patch);
    if (!updated) throw new NotFoundException('User tag not found');
    return updated;
  }

  async delete(tagId: string): Promise<{ deleted: true }> {
    const deleted = await this.repository.deleteByTagId(tagId);
    if (!deleted) throw new NotFoundException('User tag not found');
    return { deleted: true };
  }
}
