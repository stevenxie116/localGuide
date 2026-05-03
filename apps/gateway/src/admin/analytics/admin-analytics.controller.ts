import { JwtAuthGuard, Roles, RolesGuard } from '@helpplay/auth';
import { Controller, Get, UseGuards } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';

import { AdminAnalyticsService } from './admin-analytics.service';

@ApiTags('admin-analytics')
@Controller('admin/analytics')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('admin', 'operator')
export class AdminAnalyticsController {
  constructor(private readonly analyticsService: AdminAnalyticsService) {}

  @Get('overview')
  @ApiOperation({ summary: 'Analytics dashboard overview' })
  overview() {
    return this.analyticsService.overview();
  }
}
