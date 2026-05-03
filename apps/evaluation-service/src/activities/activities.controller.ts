import { HeaderUserGuard, Roles, RolesGuard } from '@helpplay/auth';
import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';

import { ActivitiesService } from './activities.service';
import { ActivityQueryDto } from './dto/activity-query.dto';
import { CreateActivityRequestDto } from './dto/create-activity.request.dto';
import { UpdateActivityRequestDto } from './dto/update-activity.request.dto';

@ApiTags('activities')
@ApiBearerAuth('JWT')
@Controller('admin/activities')
@UseGuards(HeaderUserGuard, RolesGuard)
@Roles('admin', 'operator')
export class ActivitiesController {
  constructor(private readonly activities: ActivitiesService) {}

  @Get()
  @ApiOperation({ summary: 'Admin activity list' })
  @ApiResponse({ status: 200, description: 'Activity list' })
  list(@Query() query: ActivityQueryDto) {
    return this.activities.adminList(query);
  }

  @Post()
  @ApiOperation({ summary: 'Create activity' })
  @ApiResponse({ status: 201, description: 'Created activity' })
  create(@Body() body: CreateActivityRequestDto) {
    return this.activities.create(body);
  }

  @Patch(':activityId')
  @ApiOperation({ summary: 'Update activity' })
  @ApiResponse({ status: 200, description: 'Updated activity' })
  update(@Param('activityId') activityId: string, @Body() body: UpdateActivityRequestDto) {
    return this.activities.update(activityId, body);
  }

  @Delete(':activityId')
  @ApiOperation({ summary: 'Delete activity' })
  @ApiResponse({ status: 200, description: 'Deleted activity' })
  delete(@Param('activityId') activityId: string) {
    return this.activities.delete(activityId);
  }
}
