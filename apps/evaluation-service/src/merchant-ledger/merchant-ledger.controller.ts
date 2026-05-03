import { HeaderUserGuard, Roles, RolesGuard } from '@helpplay/auth';
import { Controller, Delete, Get, Param, Query, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';

import { MerchantLedgerQueryDto } from './dto/merchant-ledger-query.dto';
import { MerchantLedgerService } from './merchant-ledger.service';

@ApiTags('merchant-ledger')
@ApiBearerAuth('JWT')
@Controller('admin/finance/merchant-ledger')
@UseGuards(HeaderUserGuard, RolesGuard)
@Roles('admin', 'operator')
export class MerchantLedgerController {
  constructor(private readonly merchantLedger: MerchantLedgerService) {}

  @Get()
  @ApiOperation({ summary: 'Admin merchant ledger list' })
  @ApiResponse({ status: 200, description: 'Merchant ledger list' })
  list(@Query() query: MerchantLedgerQueryDto) {
    return this.merchantLedger.list(query);
  }

  @Delete(':ledgerRecordId')
  @ApiOperation({ summary: 'Delete merchant ledger record' })
  @ApiResponse({ status: 200, description: 'Deleted merchant ledger record' })
  delete(@Param('ledgerRecordId') ledgerRecordId: string) {
    return this.merchantLedger.delete(ledgerRecordId);
  }
}
