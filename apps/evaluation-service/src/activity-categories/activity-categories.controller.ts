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

import { ActivityCategoriesService } from './activity-categories.service';
import { ActivityCategoryQueryDto } from './dto/activity-category-query.dto';
import { CreateActivityCategoryRequestDto } from './dto/create-activity-category.request.dto';
import { UpdateActivityCategoryRequestDto } from './dto/update-activity-category.request.dto';

@ApiTags('activity-categories')
@ApiBearerAuth('JWT')
@Controller('admin/activities/categories')
@UseGuards(HeaderUserGuard, RolesGuard)
@Roles('admin', 'operator')
export class ActivityCategoriesController {
  constructor(private readonly categories: ActivityCategoriesService) {}

  @Get()
  @ApiOperation({ summary: 'Admin activity category list' })
  @ApiResponse({ status: 200, description: 'Activity category list' })
  list(@Query() query: ActivityCategoryQueryDto) {
    return this.categories.adminList(query);
  }

  @Post()
  @ApiOperation({ summary: 'Create activity category' })
  @ApiResponse({ status: 201, description: 'Created activity category' })
  create(@Body() body: CreateActivityCategoryRequestDto) {
    return this.categories.create(body);
  }

  @Patch(':categoryId')
  @ApiOperation({ summary: 'Update activity category' })
  @ApiResponse({ status: 200, description: 'Updated activity category' })
  update(@Param('categoryId') categoryId: string, @Body() body: UpdateActivityCategoryRequestDto) {
    return this.categories.update(categoryId, body);
  }

  @Delete(':categoryId')
  @ApiOperation({ summary: 'Delete activity category' })
  @ApiResponse({ status: 200, description: 'Deleted activity category' })
  delete(@Param('categoryId') categoryId: string) {
    return this.categories.delete(categoryId);
  }
}
