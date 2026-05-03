import { AuthUser, JwtAuthGuard, Roles, RolesGuard } from '@helpplay/auth';
import { Controller, Get, Query, Req, UnauthorizedException, UseGuards } from '@nestjs/common';
import { ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';

import { AdminRechargeRecordsService } from './admin-recharge-records.service';

type AdminRequest = {
  user?: AuthUser;
};

function requireAdminUser(req: AdminRequest): AuthUser {
  if (!req.user) {
    throw new UnauthorizedException('Admin user missing after JwtAuthGuard');
  }
  return req.user;
}

@ApiTags('admin-recharge-records')
@Controller('admin/finance/recharge-records')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('admin', 'operator')
export class AdminRechargeRecordsController {
  constructor(private readonly rechargeRecords: AdminRechargeRecordsService) {}

  @Get()
  @ApiOperation({ summary: 'Admin recharge record list' })
  @ApiResponse({ status: 200, description: 'Recharge record list' })
  list(
    @Req() req: AdminRequest,
    @Query('rechargeNo') rechargeNo?: string,
    @Query('userKeyword') userKeyword?: string,
    @Query('paymentMethod') paymentMethod?: string,
    @Query('paymentStatus') paymentStatus?: string,
    @Query('submittedFrom') submittedFrom?: string,
    @Query('submittedTo') submittedTo?: string,
  ) {
    return this.rechargeRecords.list(
      {
        paymentMethod,
        paymentStatus,
        rechargeNo,
        submittedFrom,
        submittedTo,
        userKeyword,
      },
      requireAdminUser(req),
    );
  }
}
