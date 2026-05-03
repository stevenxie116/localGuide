import { HeaderUserGuard, Roles, RolesGuard } from '@helpplay/auth';
import { Controller, Delete, Get, Param, Query, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';

import { AgencyLedgerService } from './agency-ledger.service';
import { AgencyLedgerQueryDto } from './dto/agency-ledger-query.dto';

@ApiTags('agency-ledger')
@ApiBearerAuth('JWT')
@Controller('admin/finance/agency-ledger')
@UseGuards(HeaderUserGuard, RolesGuard)
@Roles('admin', 'operator')
export class AgencyLedgerController {
  constructor(private readonly agencyLedger: AgencyLedgerService) {}

  @Get()
  @ApiOperation({ summary: 'Admin agency ledger list' })
  @ApiResponse({ status: 200, description: 'Agency ledger list' })
  list(@Query() query: AgencyLedgerQueryDto) {
    return this.agencyLedger.list(query);
  }

  @Delete(':ledgerRecordId')
  @ApiOperation({ summary: 'Delete agency ledger record' })
  @ApiResponse({ status: 200, description: 'Deleted agency ledger record' })
  delete(@Param('ledgerRecordId') ledgerRecordId: string) {
    return this.agencyLedger.delete(ledgerRecordId);
  }
}
