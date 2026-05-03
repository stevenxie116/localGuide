import { AuthUser, JwtAuthGuard, Roles, RolesGuard } from '@helpplay/auth';
import {
  Body,
  Controller,
  Get,
  Param,
  Patch,
  Query,
  Req,
  UnauthorizedException,
  UseGuards,
} from '@nestjs/common';
import { ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';

import { AdminTaskBidsService } from './admin-task-bids.service';

type AdminRequest = {
  user?: AuthUser;
};

function requireAdminUser(req: AdminRequest): AuthUser {
  if (!req.user) {
    throw new UnauthorizedException('Admin user missing after JwtAuthGuard');
  }
  return req.user;
}

@ApiTags('admin-task-bids')
@Controller('admin/tasks/bids')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('admin', 'operator')
export class AdminTaskBidsController {
  constructor(private readonly taskBids: AdminTaskBidsService) {}

  @Get()
  @ApiOperation({ summary: 'Admin task bid list' })
  @ApiResponse({ status: 200, description: 'Task bid list' })
  list(
    @Req() req: AdminRequest,
    @Query('auditStatus') auditStatus?: string,
    @Query('bidFrom') bidFrom?: string,
    @Query('bidTo') bidTo?: string,
    @Query('taskId') taskId?: string,
  ) {
    return this.taskBids.list(
      {
        auditStatus,
        bidFrom,
        bidTo,
        taskId,
      },
      requireAdminUser(req),
    );
  }

  @Patch(':bidId/audit')
  @ApiOperation({ summary: 'Audit task bid' })
  @ApiResponse({ status: 200, description: 'Updated task bid audit status' })
  audit(@Req() req: AdminRequest, @Param('bidId') bidId: string, @Body() body: unknown) {
    return this.taskBids.audit(bidId, body, requireAdminUser(req));
  }
}
