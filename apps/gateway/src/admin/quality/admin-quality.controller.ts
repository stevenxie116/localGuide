import { JwtAuthGuard, Roles, RolesGuard } from '@helpplay/auth';
import { Controller, Get, Query, UseGuards } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';

import { AdminQualityService } from './admin-quality.service';

@ApiTags('admin-quality')
@Controller('admin/quality')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('admin', 'operator')
export class AdminQualityController {
  constructor(private readonly qualityService: AdminQualityService) {}

  @Get('reviews')
  @ApiOperation({ summary: 'Admin review list' })
  reviews(@Query('score') score?: string) {
    return this.qualityService.reviews(score);
  }

  @Get('complaints')
  @ApiOperation({ summary: 'Admin complaint list' })
  complaints(@Query('status') status?: string) {
    return this.qualityService.complaints(status);
  }
}
