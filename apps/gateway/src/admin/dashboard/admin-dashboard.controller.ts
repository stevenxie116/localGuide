import { JwtAuthGuard, Roles, RolesGuard } from '@helpplay/auth';
import { Controller, Get, UseGuards } from '@nestjs/common';
import { ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';

import type { BusinessDashboardOverview } from '../admin.types';

import { AdminDashboardService, type AdminDashboardOverview } from './admin-dashboard.service';

@ApiTags('admin-dashboard')
@Controller('admin/dashboard')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('admin', 'operator')
export class AdminDashboardController {
  constructor(private readonly dashboardService: AdminDashboardService) {}

  @Get('overview')
  @ApiOperation({ summary: 'Admin dashboard overview' })
  @ApiResponse({ status: 200 })
  overview(): AdminDashboardOverview {
    return this.dashboardService.getOverview();
  }

  @Get('business-overview')
  @ApiOperation({ summary: 'Admin business dashboard overview' })
  @ApiResponse({ status: 200 })
  businessOverview(): BusinessDashboardOverview {
    return this.dashboardService.getBusinessOverview();
  }
}
