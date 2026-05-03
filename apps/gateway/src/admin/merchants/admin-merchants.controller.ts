import { JwtAuthGuard, Roles, RolesGuard } from '@helpplay/auth';
import { Controller, Get, UseGuards } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';

import { AdminMerchantsService } from './admin-merchants.service';

@ApiTags('admin-merchants')
@Controller('admin/merchants')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('admin', 'operator')
export class AdminMerchantsController {
  constructor(private readonly merchantsService: AdminMerchantsService) {}

  @Get('overview')
  @ApiOperation({ summary: 'Admin merchant management overview' })
  overview() {
    return this.merchantsService.overview();
  }
}
