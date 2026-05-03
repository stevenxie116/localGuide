import { HeaderUserGuard, Roles, RolesGuard } from '@helpplay/auth';
import { Controller, Delete, Get, Param, Query, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';

import { DistributorLedgerService } from './distributor-ledger.service';
import { DistributorLedgerQueryDto } from './dto/distributor-ledger-query.dto';

@ApiTags('distributor-ledger')
@ApiBearerAuth('JWT')
@Controller('admin/finance/distributor-ledger')
@UseGuards(HeaderUserGuard, RolesGuard)
@Roles('admin', 'operator')
export class DistributorLedgerController {
  constructor(private readonly distributorLedger: DistributorLedgerService) {}

  @Get()
  @ApiOperation({ summary: 'Admin distributor ledger list' })
  @ApiResponse({ status: 200, description: 'Distributor ledger list' })
  list(@Query() query: DistributorLedgerQueryDto) {
    return this.distributorLedger.list(query);
  }

  @Delete(':ledgerRecordId')
  @ApiOperation({ summary: 'Delete distributor ledger record' })
  @ApiResponse({ status: 200, description: 'Deleted distributor ledger record' })
  delete(@Param('ledgerRecordId') ledgerRecordId: string) {
    return this.distributorLedger.delete(ledgerRecordId);
  }
}
