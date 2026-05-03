import { AuthUser, JwtAuthGuard, Roles, RolesGuard } from '@helpplay/auth';
import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Req,
  UnauthorizedException,
  UseGuards,
} from '@nestjs/common';
import { ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';

import { AdminArticleCategoriesService } from './admin-article-categories.service';

type AdminRequest = {
  user?: AuthUser;
};

function requireAdminUser(req: AdminRequest): AuthUser {
  if (!req.user) {
    throw new UnauthorizedException('Admin user missing after JwtAuthGuard');
  }
  return req.user;
}

@ApiTags('admin-article-categories')
@Controller('admin/notifications/article-categories')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('admin', 'operator')
export class AdminArticleCategoriesController {
  constructor(private readonly categories: AdminArticleCategoriesService) {}

  @Get()
  @ApiOperation({ summary: 'Admin article category list' })
  @ApiResponse({ status: 200, description: 'Article category list' })
  list(@Req() req: AdminRequest) {
    return this.categories.list(requireAdminUser(req));
  }

  @Post()
  @ApiOperation({ summary: 'Create article category' })
  @ApiResponse({ status: 201, description: 'Created article category' })
  create(@Req() req: AdminRequest, @Body() body: unknown) {
    return this.categories.create(body, requireAdminUser(req));
  }

  @Patch(':categoryId')
  @ApiOperation({ summary: 'Update article category' })
  @ApiResponse({ status: 200, description: 'Updated article category' })
  update(@Req() req: AdminRequest, @Param('categoryId') categoryId: string, @Body() body: unknown) {
    return this.categories.update(categoryId, body, requireAdminUser(req));
  }

  @Delete(':categoryId')
  @ApiOperation({ summary: 'Delete article category' })
  @ApiResponse({ status: 200, description: 'Deleted article category' })
  delete(@Req() req: AdminRequest, @Param('categoryId') categoryId: string) {
    return this.categories.delete(categoryId, requireAdminUser(req));
  }
}
