import { HeaderUserGuard, Roles, RolesGuard } from '@helpplay/auth';
import { Controller, Get, Query, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';

import { RechargeRecordQueryDto } from './dto/recharge-record-query.dto';
import { RechargeRecordsService } from './recharge-records.service';

@ApiTags('recharge-records')
@ApiBearerAuth('JWT')
@Controller('admin/finance/recharge-records')
@UseGuards(HeaderUserGuard, RolesGuard)
@Roles('admin', 'operator')
export class RechargeRecordsController {
  constructor(private readonly rechargeRecords: RechargeRecordsService) {}

  @Get()
  @ApiOperation({ summary: 'Admin recharge record list' })
  @ApiResponse({ status: 200, description: 'Recharge record list' })
  list(@Query() query: RechargeRecordQueryDto) {
    return this.rechargeRecords.list(query);
  }
}
