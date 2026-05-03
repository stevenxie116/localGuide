import { HeaderUserGuard, Roles, RolesGuard } from '@helpplay/auth';
import { Controller, Get, Query, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';

import { UrgeRecordQueryDto } from './dto/urge-record-query.dto';
import { UrgeRecordsService } from './urge-records.service';

@ApiTags('urge-records')
@ApiBearerAuth('JWT')
@Controller('admin/urge-records')
@UseGuards(HeaderUserGuard, RolesGuard)
@Roles('admin', 'operator')
export class UrgeRecordsController {
  constructor(private readonly urgeRecords: UrgeRecordsService) {}

  @Get()
  @ApiOperation({ summary: 'Admin urge record list' })
  @ApiResponse({ status: 200, description: 'Urge record list' })
  list(@Query() query: UrgeRecordQueryDto) {
    return this.urgeRecords.list(query);
  }
}
