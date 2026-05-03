import { AuthUser, JwtAuthGuard, Roles, RolesGuard } from '@helpplay/auth';
import { Controller, Get, Query, Req, UnauthorizedException, UseGuards } from '@nestjs/common';
import { ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';

import { AdminEscortLedgerService } from './admin-escort-ledger.service';

type AdminRequest = {
  user?: AuthUser;
};

function requireAdminUser(req: AdminRequest): AuthUser {
  if (!req.user) {
    throw new UnauthorizedException('Admin user missing after JwtAuthGuard');
  }
  return req.user;
}

@ApiTags('admin-escort-ledger')
@Controller('admin/finance/escort-ledger')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('admin', 'operator')
export class AdminEscortLedgerController {
  constructor(private readonly escortLedger: AdminEscortLedgerService) {}

  @Get()
  @ApiOperation({ summary: 'Admin escort ledger list' })
  @ApiResponse({ status: 200, description: 'Escort ledger list' })
  list(
    @Req() req: AdminRequest,
    @Query('escortKeyword') escortKeyword?: string,
    @Query('direction') direction?: string,
    @Query('changeType') changeType?: string,
    @Query('sourceOrderNo') sourceOrderNo?: string,
    @Query('recordedFrom') recordedFrom?: string,
    @Query('recordedTo') recordedTo?: string,
  ) {
    return this.escortLedger.list(
      {
        changeType,
        direction,
        escortKeyword,
        recordedFrom,
        recordedTo,
        sourceOrderNo,
      },
      requireAdminUser(req),
    );
  }
}
