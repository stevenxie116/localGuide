import { HeaderUserGuard, Roles, RolesGuard } from '@helpplay/auth';
import { Controller, Get, Query, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';

import { EscortLedgerQueryDto } from './dto/escort-ledger-query.dto';
import { EscortLedgerService } from './escort-ledger.service';

@ApiTags('escort-ledger')
@ApiBearerAuth('JWT')
@Controller('admin/finance/escort-ledger')
@UseGuards(HeaderUserGuard, RolesGuard)
@Roles('admin', 'operator')
export class EscortLedgerController {
  constructor(private readonly escortLedger: EscortLedgerService) {}

  @Get()
  @ApiOperation({ summary: 'Admin escort ledger list' })
  @ApiResponse({ status: 200, description: 'Escort ledger list' })
  list(@Query() query: EscortLedgerQueryDto) {
    return this.escortLedger.list(query);
  }
}
