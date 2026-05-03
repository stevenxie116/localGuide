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

import { AdminActivityCategoriesService } from './admin-activity-categories.service';

type AdminRequest = {
  user?: AuthUser;
};

function requireAdminUser(req: AdminRequest): AuthUser {
  if (!req.user) {
    throw new UnauthorizedException('Admin user missing after JwtAuthGuard');
  }
  return req.user;
}

@ApiTags('admin-activity-categories')
@Controller('admin/activities/categories')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('admin', 'operator')
export class AdminActivityCategoriesController {
  constructor(private readonly categories: AdminActivityCategoriesService) {}

  @Get()
  @ApiOperation({ summary: 'Admin activity category list' })
  @ApiResponse({ status: 200, description: 'Activity category list' })
  list(
    @Req() req: AdminRequest,
    @Query('categoryName') categoryName?: string,
    @Query('subtitle') subtitle?: string,
    @Query('visible') visible?: string,
  ) {
    return this.categories.list({ categoryName, subtitle, visible }, requireAdminUser(req));
  }

  @Post()
  @ApiOperation({ summary: 'Create activity category' })
  @ApiResponse({ status: 201, description: 'Created activity category' })
  create(@Req() req: AdminRequest, @Body() body: unknown) {
    return this.categories.create(body, requireAdminUser(req));
  }

  @Patch(':categoryId')
  @ApiOperation({ summary: 'Update activity category' })
  @ApiResponse({ status: 200, description: 'Updated activity category' })
  update(@Req() req: AdminRequest, @Param('categoryId') categoryId: string, @Body() body: unknown) {
    return this.categories.update(categoryId, body, requireAdminUser(req));
  }

  @Delete(':categoryId')
  @ApiOperation({ summary: 'Delete activity category' })
  @ApiResponse({ status: 200, description: 'Deleted activity category' })
  delete(@Req() req: AdminRequest, @Param('categoryId') categoryId: string) {
    return this.categories.delete(categoryId, requireAdminUser(req));
  }
}
