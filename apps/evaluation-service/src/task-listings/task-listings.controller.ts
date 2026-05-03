import { HeaderUserGuard, Roles, RolesGuard } from '@helpplay/auth';
import { Controller, Get, Query, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';

import { TaskListingQueryDto } from './dto/task-listing-query.dto';
import { TaskListingsService } from './task-listings.service';

@ApiTags('task-listings')
@ApiBearerAuth('JWT')
@Controller('admin/tasks/listings')
@UseGuards(HeaderUserGuard, RolesGuard)
@Roles('admin', 'operator')
export class TaskListingsController {
  constructor(private readonly taskListings: TaskListingsService) {}

  @Get()
  @ApiOperation({ summary: 'Admin task listing list' })
  @ApiResponse({ status: 200, description: 'Task listing list' })
  list(@Query() query: TaskListingQueryDto) {
    return this.taskListings.list(query);
  }
}
