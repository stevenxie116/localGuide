import { AuthUser, JwtAuthGuard, Roles, RolesGuard } from '@helpplay/auth';
import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Query,
  Req,
  UnauthorizedException,
  UseGuards,
} from '@nestjs/common';
import { ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';

import { AdminAdCategoriesService } from './admin-ad-categories.service';

type AdminRequest = {
  user?: AuthUser;
};

function requireAdminUser(req: AdminRequest): AuthUser {
  if (!req.user) {
    throw new UnauthorizedException('Admin user missing after JwtAuthGuard');
  }
  return req.user;
}

@ApiTags('admin-ad-categories')
@Controller('admin/ads/categories')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('admin', 'operator')
export class AdminAdCategoriesController {
  constructor(private readonly categories: AdminAdCategoriesService) {}

  @Get()
  @ApiOperation({ summary: 'Admin ad category list' })
  @ApiResponse({ status: 200, description: 'Ad category list' })
  list(@Req() req: AdminRequest, @Query('categoryName') categoryName?: string) {
    return this.categories.list({ categoryName }, requireAdminUser(req));
  }

  @Post()
  @ApiOperation({ summary: 'Create ad category' })
  @ApiResponse({ status: 201, description: 'Created ad category' })
  create(@Req() req: AdminRequest, @Body() body: unknown) {
    return this.categories.create(body, requireAdminUser(req));
  }

  @Patch(':categoryId')
  @ApiOperation({ summary: 'Update ad category' })
  @ApiResponse({ status: 200, description: 'Updated ad category' })
  update(@Req() req: AdminRequest, @Param('categoryId') categoryId: string, @Body() body: unknown) {
    return this.categories.update(categoryId, body, requireAdminUser(req));
  }

  @Delete(':categoryId')
  @ApiOperation({ summary: 'Delete ad category' })
  @ApiResponse({ status: 200, description: 'Deleted ad category' })
  delete(@Req() req: AdminRequest, @Param('categoryId') categoryId: string) {
    return this.categories.delete(categoryId, requireAdminUser(req));
  }
}
