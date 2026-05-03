import { AuthUser, JwtAuthGuard, Roles, RolesGuard } from '@helpplay/auth';
import { Controller, Get, Query, Req, UnauthorizedException, UseGuards } from '@nestjs/common';
import { ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';

import { AdminRewardRecordsService } from './admin-reward-records.service';

type AdminRequest = {
  user?: AuthUser;
};

function requireAdminUser(req: AdminRequest): AuthUser {
  if (!req.user) {
    throw new UnauthorizedException('Admin user missing after JwtAuthGuard');
  }
  return req.user;
}

@ApiTags('admin-reward-records')
@Controller('admin/orders/reward-records')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('admin', 'operator')
export class AdminRewardRecordsController {
  constructor(private readonly rewardRecords: AdminRewardRecordsService) {}

  @Get()
  @ApiOperation({ summary: 'Admin reward record list' })
  @ApiResponse({ status: 200, description: 'Reward record list' })
  list(
    @Req() req: AdminRequest,
    @Query('sourceOrderNo') sourceOrderNo?: string,
    @Query('userKeyword') userKeyword?: string,
    @Query('escortKeyword') escortKeyword?: string,
    @Query('rewardedFrom') rewardedFrom?: string,
    @Query('rewardedTo') rewardedTo?: string,
  ) {
    return this.rewardRecords.list(
      {
        escortKeyword,
        rewardedFrom,
        rewardedTo,
        sourceOrderNo,
        userKeyword,
      },
      requireAdminUser(req),
    );
  }
}
