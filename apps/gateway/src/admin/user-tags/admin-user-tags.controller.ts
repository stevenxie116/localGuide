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

import { AdminUserTagsService } from './admin-user-tags.service';

type AdminRequest = {
  user?: AuthUser;
};

function requireAdminUser(req: AdminRequest): AuthUser {
  if (!req.user) {
    throw new UnauthorizedException('Admin user missing after JwtAuthGuard');
  }
  return req.user;
}

@ApiTags('admin-user-tags')
@Controller('admin/users/user-tags')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('admin', 'operator')
export class AdminUserTagsController {
  constructor(private readonly tags: AdminUserTagsService) {}

  @Get()
  @ApiOperation({ summary: 'Admin user tag list' })
  @ApiResponse({ status: 200, description: 'User tag list' })
  list(@Req() req: AdminRequest, @Query('tagName') tagName?: string) {
    return this.tags.list({ tagName }, requireAdminUser(req));
  }

  @Post()
  @ApiOperation({ summary: 'Create user tag' })
  @ApiResponse({ status: 201, description: 'Created user tag' })
  create(@Req() req: AdminRequest, @Body() body: unknown) {
    return this.tags.create(body, requireAdminUser(req));
  }

  @Patch(':tagId')
  @ApiOperation({ summary: 'Update user tag' })
  @ApiResponse({ status: 200, description: 'Updated user tag' })
  update(@Req() req: AdminRequest, @Param('tagId') tagId: string, @Body() body: unknown) {
    return this.tags.update(tagId, body, requireAdminUser(req));
  }

  @Delete(':tagId')
  @ApiOperation({ summary: 'Delete user tag' })
  @ApiResponse({ status: 200, description: 'Deleted user tag' })
  delete(@Req() req: AdminRequest, @Param('tagId') tagId: string) {
    return this.tags.delete(tagId, requireAdminUser(req));
  }
}
