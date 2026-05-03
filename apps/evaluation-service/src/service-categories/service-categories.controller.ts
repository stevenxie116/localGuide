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

import { CreateServiceCategoryRequestDto } from './dto/create-service-category.request.dto';
import { ServiceCategoryQueryDto } from './dto/service-category-query.dto';
import { UpdateServiceCategoryRequestDto } from './dto/update-service-category.request.dto';
import { ServiceCategoriesService } from './service-categories.service';

@ApiTags('service-categories')
@ApiBearerAuth('JWT')
@Controller('admin/services/categories')
@UseGuards(HeaderUserGuard, RolesGuard)
@Roles('admin', 'operator')
export class ServiceCategoriesController {
  constructor(private readonly categories: ServiceCategoriesService) {}

  @Get()
  @ApiOperation({ summary: 'Admin service category list' })
  @ApiResponse({ status: 200, description: 'Service category list' })
  list(@Query() query: ServiceCategoryQueryDto) {
    return this.categories.adminList(query);
  }

  @Post()
  @ApiOperation({ summary: 'Create service category' })
  @ApiResponse({ status: 201, description: 'Created service category' })
  create(@Body() body: CreateServiceCategoryRequestDto) {
    return this.categories.create(body);
  }

  @Patch(':categoryId')
  @ApiOperation({ summary: 'Update service category' })
  @ApiResponse({ status: 200, description: 'Updated service category' })
  update(@Param('categoryId') categoryId: string, @Body() body: UpdateServiceCategoryRequestDto) {
    return this.categories.update(categoryId, body);
  }

  @Delete(':categoryId')
  @ApiOperation({ summary: 'Delete service category' })
  @ApiResponse({ status: 200, description: 'Deleted service category' })
  delete(@Param('categoryId') categoryId: string) {
    return this.categories.delete(categoryId);
  }
}
