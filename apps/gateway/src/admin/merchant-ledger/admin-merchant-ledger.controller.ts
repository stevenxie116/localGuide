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

import { AdminMerchantLedgerService } from './admin-merchant-ledger.service';

type AdminRequest = {
  user?: AuthUser;
};

function requireAdminUser(req: AdminRequest): AuthUser {
  if (!req.user) {
    throw new UnauthorizedException('Admin user missing after JwtAuthGuard');
  }
  return req.user;
}

@ApiTags('admin-merchant-ledger')
@Controller('admin/finance/merchant-ledger')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('admin', 'operator')
export class AdminMerchantLedgerController {
  constructor(private readonly merchantLedger: AdminMerchantLedgerService) {}

  @Get()
  @ApiOperation({ summary: 'Admin merchant ledger list' })
  @ApiResponse({ status: 200, description: 'Merchant ledger list' })
  list(
    @Req() req: AdminRequest,
    @Query('merchantId') merchantId?: string,
    @Query('paymentMethod') paymentMethod?: string,
    @Query('direction') direction?: string,
    @Query('createdFrom') createdFrom?: string,
    @Query('createdTo') createdTo?: string,
  ) {
    return this.merchantLedger.list(
      {
        merchantId,
        paymentMethod,
        direction,
        createdFrom,
        createdTo,
      },
      requireAdminUser(req),
    );
  }

  @Delete(':ledgerRecordId')
  @ApiOperation({ summary: 'Delete merchant ledger record' })
  @ApiResponse({ status: 200, description: 'Deleted merchant ledger record' })
  delete(@Req() req: AdminRequest, @Param('ledgerRecordId') ledgerRecordId: string) {
    return this.merchantLedger.delete(ledgerRecordId, requireAdminUser(req));
  }
}
