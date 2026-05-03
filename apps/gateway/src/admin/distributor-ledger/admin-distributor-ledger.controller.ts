import { AuthUser, JwtAuthGuard, Roles, RolesGuard } from '@helpplay/auth';
import {
  Controller,
  Delete,
  Get,
  Param,
  Query,
  Req,
  UnauthorizedException,
  UseGuards,
} from '@nestjs/common';
import { ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';

import { AdminDistributorLedgerService } from './admin-distributor-ledger.service';

type AdminRequest = {
  user?: AuthUser;
};

function requireAdminUser(req: AdminRequest): AuthUser {
  if (!req.user) {
    throw new UnauthorizedException('Admin user missing after JwtAuthGuard');
  }
  return req.user;
}

@ApiTags('admin-distributor-ledger')
@Controller('admin/finance/distributor-ledger')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('admin', 'operator')
export class AdminDistributorLedgerController {
  constructor(private readonly distributorLedger: AdminDistributorLedgerService) {}

  @Get()
  @ApiOperation({ summary: 'Admin distributor ledger list' })
  @ApiResponse({ status: 200, description: 'Distributor ledger list' })
  list(
    @Req() req: AdminRequest,
    @Query('distributorId') distributorId?: string,
    @Query('direction') direction?: string,
    @Query('createdFrom') createdFrom?: string,
    @Query('createdTo') createdTo?: string,
  ) {
    return this.distributorLedger.list(
      {
        distributorId,
        direction,
        createdFrom,
        createdTo,
      },
      requireAdminUser(req),
    );
  }

  @Delete(':ledgerRecordId')
  @ApiOperation({ summary: 'Delete distributor ledger record' })
  @ApiResponse({ status: 200, description: 'Deleted distributor ledger record' })
  delete(@Req() req: AdminRequest, @Param('ledgerRecordId') ledgerRecordId: string) {
    return this.distributorLedger.delete(ledgerRecordId, requireAdminUser(req));
  }
}
