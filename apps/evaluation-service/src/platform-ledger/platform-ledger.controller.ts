import { HeaderUserGuard, Roles, RolesGuard } from '@helpplay/auth';
import { Controller, Get, Query, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';

import { PlatformLedgerQueryDto } from './dto/platform-ledger-query.dto';
import { PlatformLedgerService } from './platform-ledger.service';

@ApiTags('platform-ledger')
@ApiBearerAuth('JWT')
@Controller('admin/finance/platform-ledger')
@UseGuards(HeaderUserGuard, RolesGuard)
@Roles('admin', 'operator')
export class PlatformLedgerController {
  constructor(private readonly platformLedger: PlatformLedgerService) {}

  @Get()
  @ApiOperation({ summary: 'Admin platform ledger list' })
  @ApiResponse({ status: 200, description: 'Platform ledger list' })
  list(@Query() query: PlatformLedgerQueryDto) {
    return this.platformLedger.list(query);
  }
}
