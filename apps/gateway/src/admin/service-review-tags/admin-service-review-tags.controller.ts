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

import { AdminServiceReviewTagsService } from './admin-service-review-tags.service';

type AdminRequest = {
  user?: AuthUser;
};

function requireAdminUser(req: AdminRequest): AuthUser {
  if (!req.user) {
    throw new UnauthorizedException('Admin user missing after JwtAuthGuard');
  }
  return req.user;
}

@ApiTags('admin-service-review-tags')
@Controller('admin/orders/service-review-tags')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('admin', 'operator')
export class AdminServiceReviewTagsController {
  constructor(private readonly tags: AdminServiceReviewTagsService) {}

  @Get()
  @ApiOperation({ summary: 'Admin service review tag list' })
  @ApiResponse({ status: 200, description: 'Service review tag list' })
  list(@Req() req: AdminRequest, @Query('tagName') tagName?: string) {
    return this.tags.list({ tagName }, requireAdminUser(req));
  }

  @Post()
  @ApiOperation({ summary: 'Create service review tag' })
  @ApiResponse({ status: 201, description: 'Created service review tag' })
  create(@Req() req: AdminRequest, @Body() body: unknown) {
    return this.tags.create(body, requireAdminUser(req));
  }

  @Patch(':tagId')
  @ApiOperation({ summary: 'Update service review tag' })
  @ApiResponse({ status: 200, description: 'Updated service review tag' })
  update(@Req() req: AdminRequest, @Param('tagId') tagId: string, @Body() body: unknown) {
    return this.tags.update(tagId, body, requireAdminUser(req));
  }

  @Delete(':tagId')
  @ApiOperation({ summary: 'Delete service review tag' })
  @ApiResponse({ status: 200, description: 'Deleted service review tag' })
  delete(@Req() req: AdminRequest, @Param('tagId') tagId: string) {
    return this.tags.delete(tagId, requireAdminUser(req));
  }
}
