import { HeaderUserGuard, Roles, RolesGuard } from '@helpplay/auth';
import { Body, Controller, Get, Param, Patch, Query, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';

import { AuditTaskBidRequestDto } from './dto/audit-task-bid.request.dto';
import { TaskBidQueryDto } from './dto/task-bid-query.dto';
import { TaskBidsService } from './task-bids.service';

@ApiTags('task-bids')
@ApiBearerAuth('JWT')
@Controller('admin/tasks/bids')
@UseGuards(HeaderUserGuard, RolesGuard)
@Roles('admin', 'operator')
export class TaskBidsController {
  constructor(private readonly taskBids: TaskBidsService) {}

  @Get()
  @ApiOperation({ summary: 'Admin task bid list' })
  @ApiResponse({ status: 200, description: 'Task bid list' })
  list(@Query() query: TaskBidQueryDto) {
    return this.taskBids.list(query);
  }

  @Patch(':bidId/audit')
  @ApiOperation({ summary: 'Audit task bid' })
  @ApiResponse({ status: 200, description: 'Updated task bid audit status' })
  audit(@Param('bidId') bidId: string, @Body() body: AuditTaskBidRequestDto) {
    return this.taskBids.audit(bidId, body);
  }
}
