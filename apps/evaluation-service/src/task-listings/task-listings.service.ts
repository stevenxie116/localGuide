import { Injectable } from '@nestjs/common';

import { TaskListingQueryDto } from './dto/task-listing-query.dto';
import { TaskListing } from './task-listing.entity';
import { TaskListingsRepository } from './task-listings.repository';

@Injectable()
export class TaskListingsService {
  constructor(private readonly repository: TaskListingsRepository) {}

  async list(query: TaskListingQueryDto): Promise<TaskListing[]> {
    return this.repository.findForAdmin({
      publishedFrom: query.publishedFrom,
      publishedTo: query.publishedTo,
      taskType: query.taskType,
      title: query.title,
      userKeyword: query.userKeyword,
    });
  }
}
