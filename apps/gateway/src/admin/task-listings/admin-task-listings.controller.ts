import { AuthUser, JwtAuthGuard, Roles, RolesGuard } from '@helpplay/auth';
import { Controller, Get, Query, Req, UnauthorizedException, UseGuards } from '@nestjs/common';
import { ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';

import { AdminTaskListingsService } from './admin-task-listings.service';

type AdminRequest = {
  user?: AuthUser;
};

function requireAdminUser(req: AdminRequest): AuthUser {
  if (!req.user) {
    throw new UnauthorizedException('Admin user missing after JwtAuthGuard');
  }
  return req.user;
}

@ApiTags('admin-task-listings')
@Controller('admin/tasks/listings')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('admin', 'operator')
export class AdminTaskListingsController {
  constructor(private readonly taskListings: AdminTaskListingsService) {}

  @Get()
  @ApiOperation({ summary: 'Admin task listing list' })
  @ApiResponse({ status: 200, description: 'Task listing list' })
  list(
    @Req() req: AdminRequest,
    @Query('title') title?: string,
    @Query('userKeyword') userKeyword?: string,
    @Query('publishedFrom') publishedFrom?: string,
    @Query('publishedTo') publishedTo?: string,
    @Query('taskType') taskType?: string,
  ) {
    return this.taskListings.list(
      {
        publishedFrom,
        publishedTo,
        taskType,
        title,
        userKeyword,
      },
      requireAdminUser(req),
    );
  }
}
