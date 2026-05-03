import { BaseRepository } from '@helpplay/mongo';
import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { FilterQuery, Model } from 'mongoose';

import { TaskListing, TaskListingTaskType } from './task-listing.entity';

export type TaskListingAdminQuery = {
  publishedFrom?: string;
  publishedTo?: string;
  taskType?: TaskListingTaskType;
  title?: string;
  userKeyword?: string;
};

function escapeRegex(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function keywordRegex(value: string): RegExp {
  return new RegExp(escapeRegex(value.trim()), 'i');
}

@Injectable()
export class TaskListingsRepository extends BaseRepository<TaskListing> {
  constructor(@InjectModel(TaskListing.name) model: Model<TaskListing>) {
    super(model);
  }

  async findForAdmin(query: TaskListingAdminQuery): Promise<TaskListing[]> {
    const filter: FilterQuery<TaskListing> = {};
    const and: FilterQuery<TaskListing>[] = [];

    if (query.taskType) filter.taskType = query.taskType;
    if (query.title?.trim()) filter.title = keywordRegex(query.title);
    if (query.userKeyword?.trim()) {
      const regex = keywordRegex(query.userKeyword);
      and.push({
        $or: [
          { 'publisher.nickname': regex },
          { 'publisher.phone': regex },
          { 'publisher.userId': regex },
        ],
      });
    }
    if (query.publishedFrom || query.publishedTo) {
      filter.createdAt = {};
      if (query.publishedFrom) filter.createdAt.$gte = query.publishedFrom;
      if (query.publishedTo) filter.createdAt.$lte = query.publishedTo;
    }
    if (and.length > 0) filter.$and = and;

    const rows = await this.model.find(filter).sort({ createdAt: -1 }).lean<TaskListing[]>().exec();
    return rows as TaskListing[];
  }
}
