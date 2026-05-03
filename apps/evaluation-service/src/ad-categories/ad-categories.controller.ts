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

import { AdCategoriesService } from './ad-categories.service';
import { AdCategoryQueryDto } from './dto/ad-category-query.dto';
import { CreateAdCategoryRequestDto } from './dto/create-ad-category.request.dto';
import { UpdateAdCategoryRequestDto } from './dto/update-ad-category.request.dto';

@ApiTags('ad-categories')
@ApiBearerAuth('JWT')
@Controller('admin/ads/categories')
@UseGuards(HeaderUserGuard, RolesGuard)
@Roles('admin', 'operator')
export class AdCategoriesController {
  constructor(private readonly categories: AdCategoriesService) {}

  @Get()
  @ApiOperation({ summary: 'Admin ad category list' })
  @ApiResponse({ status: 200, description: 'Ad category list' })
  list(@Query() query: AdCategoryQueryDto) {
    return this.categories.adminList(query);
  }

  @Post()
  @ApiOperation({ summary: 'Create ad category' })
  @ApiResponse({ status: 201, description: 'Created ad category' })
  create(@Body() body: CreateAdCategoryRequestDto) {
    return this.categories.create(body);
  }

  @Patch(':categoryId')
  @ApiOperation({ summary: 'Update ad category' })
  @ApiResponse({ status: 200, description: 'Updated ad category' })
  update(@Param('categoryId') categoryId: string, @Body() body: UpdateAdCategoryRequestDto) {
    return this.categories.update(categoryId, body);
  }

  @Delete(':categoryId')
  @ApiOperation({ summary: 'Delete ad category' })
  @ApiResponse({ status: 200, description: 'Deleted ad category' })
  delete(@Param('categoryId') categoryId: string) {
    return this.categories.delete(categoryId);
  }
}
