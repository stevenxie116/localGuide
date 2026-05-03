import { HeaderUserGuard, Roles, RolesGuard } from '@helpplay/auth';
import { Controller, Delete, Get, Param, Query, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';

import { BrowsingRecordsService } from './browsing-records.service';
import { BrowsingRecordQueryDto } from './dto/browsing-record-query.dto';

@ApiTags('browsing-records')
@ApiBearerAuth('JWT')
@Controller('admin/dynamics/browsing-records')
@UseGuards(HeaderUserGuard, RolesGuard)
@Roles('admin', 'operator')
export class BrowsingRecordsController {
  constructor(private readonly browsingRecords: BrowsingRecordsService) {}

  @Get()
  @ApiOperation({ summary: 'Admin browsing record list' })
  @ApiResponse({ status: 200, description: 'Browsing record list' })
  list(@Query() query: BrowsingRecordQueryDto) {
    return this.browsingRecords.list(query);
  }

  @Delete(':browseRecordId')
  @ApiOperation({ summary: 'Delete browsing record' })
  @ApiResponse({ status: 200, description: 'Deleted browsing record' })
  delete(@Param('browseRecordId') browseRecordId: string) {
    return this.browsingRecords.delete(browseRecordId);
  }
}
