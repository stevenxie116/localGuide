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

import { AdminAgencyLedgerService } from './admin-agency-ledger.service';

type AdminRequest = {
  user?: AuthUser;
};

function requireAdminUser(req: AdminRequest): AuthUser {
  if (!req.user) {
    throw new UnauthorizedException('Admin user missing after JwtAuthGuard');
  }
  return req.user;
}

@ApiTags('admin-agency-ledger')
@Controller('admin/finance/agency-ledger')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('admin', 'operator')
export class AdminAgencyLedgerController {
  constructor(private readonly agencyLedger: AdminAgencyLedgerService) {}

  @Get()
  @ApiOperation({ summary: 'Admin agency ledger list' })
  @ApiResponse({ status: 200, description: 'Agency ledger list' })
  list(
    @Req() req: AdminRequest,
    @Query('agencyId') agencyId?: string,
    @Query('direction') direction?: string,
    @Query('createdFrom') createdFrom?: string,
    @Query('createdTo') createdTo?: string,
  ) {
    return this.agencyLedger.list(
      {
        agencyId,
        direction,
        createdFrom,
        createdTo,
      },
      requireAdminUser(req),
    );
  }

  @Delete(':ledgerRecordId')
  @ApiOperation({ summary: 'Delete agency ledger record' })
  @ApiResponse({ status: 200, description: 'Deleted agency ledger record' })
  delete(@Req() req: AdminRequest, @Param('ledgerRecordId') ledgerRecordId: string) {
    return this.agencyLedger.delete(ledgerRecordId, requireAdminUser(req));
  }
}
