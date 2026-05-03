import { HeaderUserGuard, Roles, RolesGuard } from '@helpplay/auth';
import { Controller, Get, Query, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';

import { RefundRecordQueryDto } from './dto/refund-record-query.dto';
import { RefundRecordsService } from './refund-records.service';

@ApiTags('refund-records')
@ApiBearerAuth('JWT')
@Controller('admin/finance/refund-records')
@UseGuards(HeaderUserGuard, RolesGuard)
@Roles('admin', 'operator')
export class RefundRecordsController {
  constructor(private readonly refundRecords: RefundRecordsService) {}

  @Get()
  @ApiOperation({ summary: 'Admin refund record list' })
  @ApiResponse({ status: 200, description: 'Refund record list' })
  list(@Query() query: RefundRecordQueryDto) {
    return this.refundRecords.list(query);
  }
}
