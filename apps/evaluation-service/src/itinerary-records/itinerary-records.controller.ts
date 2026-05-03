import { HeaderUserGuard, Roles, RolesGuard } from '@helpplay/auth';
import { Controller, Get, Query, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';

import { ItineraryRecordQueryDto } from './dto/itinerary-record-query.dto';
import { ItineraryRecordsService } from './itinerary-records.service';

@ApiTags('itinerary-records')
@ApiBearerAuth('JWT')
@Controller('admin/itinerary-records')
@UseGuards(HeaderUserGuard, RolesGuard)
@Roles('admin', 'operator')
export class ItineraryRecordsController {
  constructor(private readonly itineraryRecords: ItineraryRecordsService) {}

  @Get()
  @ApiOperation({ summary: 'Admin itinerary record list' })
  @ApiResponse({ status: 200, description: 'Itinerary record list' })
  list(@Query() query: ItineraryRecordQueryDto) {
    return this.itineraryRecords.list(query);
  }
}
