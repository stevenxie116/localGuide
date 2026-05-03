import { JwtAuthGuard, Roles, RolesGuard } from '@helpplay/auth';
import { Controller, Get, UseGuards } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';

import { AdminActivityOrdersService } from './admin-activity-orders.service';

@ApiTags('admin-activity-orders')
@Controller('admin/activity-orders')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('admin', 'operator')
export class AdminActivityOrdersController {
  constructor(private readonly activityOrdersService: AdminActivityOrdersService) {}

  @Get('overview')
  @ApiOperation({ summary: 'Admin activity order overview' })
  overview() {
    return this.activityOrdersService.overview();
  }
}
