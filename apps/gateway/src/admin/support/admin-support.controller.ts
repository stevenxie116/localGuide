import { JwtAuthGuard, Roles, RolesGuard } from '@helpplay/auth';
import { Controller, Get, UseGuards } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';

import { AdminSupportService } from './admin-support.service';

@ApiTags('admin-support')
@Controller('admin/support')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('admin', 'operator')
export class AdminSupportController {
  constructor(private readonly supportService: AdminSupportService) {}

  @Get('overview')
  @ApiOperation({ summary: 'Admin support overview' })
  overview() {
    return this.supportService.overview();
  }
}
