import { AuthUser, JwtAuthGuard, Roles, RolesGuard } from '@helpplay/auth';
import { Controller, Get, Query, Req, UnauthorizedException, UseGuards } from '@nestjs/common';
import { ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';

import { AdminPlatformLedgerService } from './admin-platform-ledger.service';

type AdminRequest = {
  user?: AuthUser;
};

function requireAdminUser(req: AdminRequest): AuthUser {
  if (!req.user) {
    throw new UnauthorizedException('Admin user missing after JwtAuthGuard');
  }
  return req.user;
}

@ApiTags('admin-platform-ledger')
@Controller('admin/finance/platform-ledger')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('admin', 'operator')
export class AdminPlatformLedgerController {
  constructor(private readonly platformLedger: AdminPlatformLedgerService) {}

  @Get()
  @ApiOperation({ summary: 'Admin platform ledger list' })
  @ApiResponse({ status: 200, description: 'Platform ledger list' })
  list(
    @Req() req: AdminRequest,
    @Query('role') role?: string,
    @Query('direction') direction?: string,
    @Query('orderNo') orderNo?: string,
    @Query('recordedFrom') recordedFrom?: string,
    @Query('recordedTo') recordedTo?: string,
  ) {
    return this.platformLedger.list(
      {
        direction,
        orderNo,
        recordedFrom,
        recordedTo,
        role,
      },
      requireAdminUser(req),
    );
  }
}
