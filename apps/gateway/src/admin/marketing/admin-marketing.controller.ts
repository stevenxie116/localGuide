import { JwtAuthGuard, Roles, RolesGuard } from '@helpplay/auth';
import { Controller, Get, UseGuards } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';

import { AdminMarketingService } from './admin-marketing.service';

@ApiTags('admin-marketing')
@Controller('admin/marketing')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('admin', 'operator')
export class AdminMarketingController {
  constructor(private readonly marketingService: AdminMarketingService) {}

  @Get('banners')
  @ApiOperation({ summary: 'Banner and ad slot management list' })
  banners() {
    return this.marketingService.banners();
  }

  @Get('activities')
  @ApiOperation({ summary: 'Marketing activity management list' })
  activities() {
    return this.marketingService.activities();
  }

  @Get('coupons')
  @ApiOperation({ summary: 'Coupon management list' })
  coupons() {
    return this.marketingService.coupons();
  }

  @Get('pushes')
  @ApiOperation({ summary: 'Push management list' })
  pushes() {
    return this.marketingService.pushes();
  }

  @Get('referral-rules')
  @ApiOperation({ summary: 'Referral reward configuration list' })
  referralRules() {
    return this.marketingService.referralRules();
  }

  @Get('points-rules')
  @ApiOperation({ summary: 'Points earning rule list' })
  pointsRules() {
    return this.marketingService.pointsRules();
  }

  @Get('points-rewards')
  @ApiOperation({ summary: 'Points reward list' })
  pointsRewards() {
    return this.marketingService.pointsRewards();
  }
}
