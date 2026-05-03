import { BaseRepository } from '@helpplay/mongo';
import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { FilterQuery, Model } from 'mongoose';

import { TaskBid, TaskBidAuditStatus } from './task-bid.entity';

export type TaskBidAdminQuery = {
  auditStatus?: TaskBidAuditStatus;
  bidFrom?: string;
  bidTo?: string;
  taskId?: string;
};

@Injectable()
export class TaskBidsRepository extends BaseRepository<TaskBid> {
  constructor(@InjectModel(TaskBid.name) model: Model<TaskBid>) {
    super(model);
  }

  async findForAdmin(query: TaskBidAdminQuery): Promise<TaskBid[]> {
    const filter: FilterQuery<TaskBid> = {};
    if (query.auditStatus) filter.auditStatus = query.auditStatus;
    if (query.taskId) filter['task.taskId'] = query.taskId;
    if (query.bidFrom || query.bidTo) {
      filter.bidAt = {};
      if (query.bidFrom) filter.bidAt.$gte = query.bidFrom;
      if (query.bidTo) filter.bidAt.$lte = query.bidTo;
    }

    const rows = await this.model.find(filter).sort({ bidAt: -1 }).lean<TaskBid[]>().exec();
    return rows as TaskBid[];
  }

  async updateAuditStatus(
    bidId: string,
    input: { auditStatus: TaskBidAuditStatus; rejectReason: string },
  ): Promise<TaskBid | null> {
    const auditedAt = new Date().toISOString().slice(0, 19).replace('T', ' ');
    return this.updateOne(
      { bidId },
      {
        $set: {
          auditStatus: input.auditStatus,
          rejectReason: input.rejectReason,
          auditedAt,
          updatedAt: auditedAt,
        },
      },
    );
  }
}
