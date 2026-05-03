import { HeaderUserGuard, Roles, RolesGuard } from '@helpplay/auth';
import { Body, Controller, Delete, Get, Param, Patch, Post, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';

import { ArticleCategoriesService } from './article-categories.service';
import { CreateArticleCategoryRequestDto } from './dto/create-article-category.request.dto';
import { UpdateArticleCategoryRequestDto } from './dto/update-article-category.request.dto';

@ApiTags('article-categories')
@ApiBearerAuth('JWT')
@Controller('admin/notifications/article-categories')
@UseGuards(HeaderUserGuard, RolesGuard)
@Roles('admin', 'operator')
export class ArticleCategoriesController {
  constructor(private readonly categories: ArticleCategoriesService) {}

  @Get()
  @ApiOperation({ summary: 'Admin article category list' })
  @ApiResponse({ status: 200, description: 'Article category list' })
  list() {
    return this.categories.adminList();
  }

  @Post()
  @ApiOperation({ summary: 'Create article category' })
  @ApiResponse({ status: 201, description: 'Created article category' })
  create(@Body() body: CreateArticleCategoryRequestDto) {
    return this.categories.create(body);
  }

  @Patch(':categoryId')
  @ApiOperation({ summary: 'Update article category' })
  @ApiResponse({ status: 200, description: 'Updated article category' })
  update(@Param('categoryId') categoryId: string, @Body() body: UpdateArticleCategoryRequestDto) {
    return this.categories.update(categoryId, body);
  }

  @Delete(':categoryId')
  @ApiOperation({ summary: 'Delete article category' })
  @ApiResponse({ status: 200, description: 'Deleted article category' })
  delete(@Param('categoryId') categoryId: string) {
    return this.categories.delete(categoryId);
  }
}
