import { HeaderUserGuard, Roles, RolesGuard } from '@helpplay/auth';
import { Controller, Get, Query, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';

import { RewardRecordQueryDto } from './dto/reward-record-query.dto';
import { RewardRecordsService } from './reward-records.service';

@ApiTags('reward-records')
@ApiBearerAuth('JWT')
@Controller('admin/reward-records')
@UseGuards(HeaderUserGuard, RolesGuard)
@Roles('admin', 'operator')
export class RewardRecordsController {
  constructor(private readonly rewardRecords: RewardRecordsService) {}

  @Get()
  @ApiOperation({ summary: 'Admin reward record list' })
  @ApiResponse({ status: 200, description: 'Reward record list' })
  list(@Query() query: RewardRecordQueryDto) {
    return this.rewardRecords.list(query);
  }
}
