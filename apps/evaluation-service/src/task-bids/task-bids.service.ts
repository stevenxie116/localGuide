import { Injectable, NotFoundException } from '@nestjs/common';

import { AuditTaskBidRequestDto } from './dto/audit-task-bid.request.dto';
import { TaskBidQueryDto } from './dto/task-bid-query.dto';
import { TaskBid } from './task-bid.entity';
import { TaskBidsRepository } from './task-bids.repository';

@Injectable()
export class TaskBidsService {
  constructor(private readonly repository: TaskBidsRepository) {}

  async list(query: TaskBidQueryDto): Promise<TaskBid[]> {
    return this.repository.findForAdmin({
      auditStatus: query.auditStatus,
      bidFrom: query.bidFrom,
      bidTo: query.bidTo,
      taskId: query.taskId,
    });
  }

  async audit(bidId: string, input: AuditTaskBidRequestDto): Promise<TaskBid> {
    const updated = await this.repository.updateAuditStatus(bidId, {
      auditStatus: input.auditStatus,
      rejectReason: input.rejectReason ?? '',
    });
    if (!updated) throw new NotFoundException('Task bid not found');
    return updated;
  }
}
