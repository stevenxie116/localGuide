import { AuthUser, JwtAuthGuard, Roles, RolesGuard } from '@helpplay/auth';
import { Controller, Get, Query, Req, UnauthorizedException, UseGuards } from '@nestjs/common';
import { ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';

import { AdminRefundRecordsService } from './admin-refund-records.service';

type AdminRequest = {
  user?: AuthUser;
};

function requireAdminUser(req: AdminRequest): AuthUser {
  if (!req.user) {
    throw new UnauthorizedException('Admin user missing after JwtAuthGuard');
  }
  return req.user;
}

@ApiTags('admin-refund-records')
@Controller('admin/finance/refund-records')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('admin', 'operator')
export class AdminRefundRecordsController {
  constructor(private readonly refundRecords: AdminRefundRecordsService) {}

  @Get()
  @ApiOperation({ summary: 'Admin refund record list' })
  @ApiResponse({ status: 200, description: 'Refund record list' })
  list(
    @Req() req: AdminRequest,
    @Query('refundNo') refundNo?: string,
    @Query('sourceOrderNo') sourceOrderNo?: string,
    @Query('userKeyword') userKeyword?: string,
    @Query('orderType') orderType?: string,
    @Query('refundStatus') refundStatus?: string,
    @Query('recordedFrom') recordedFrom?: string,
    @Query('recordedTo') recordedTo?: string,
  ) {
    return this.refundRecords.list(
      {
        orderType,
        recordedFrom,
        recordedTo,
        refundNo,
        refundStatus,
        sourceOrderNo,
        userKeyword,
      },
      requireAdminUser(req),
    );
  }
}
