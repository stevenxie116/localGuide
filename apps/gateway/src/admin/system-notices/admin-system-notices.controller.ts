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

import { AdminSystemNoticesService } from './admin-system-notices.service';

type AdminRequest = {
  user?: AuthUser;
};

function requireAdminUser(req: AdminRequest): AuthUser {
  if (!req.user) {
    throw new UnauthorizedException('Admin user missing after JwtAuthGuard');
  }
  return req.user;
}

@ApiTags('admin-system-notices')
@Controller('admin/ads/system-notices')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('admin', 'operator')
export class AdminSystemNoticesController {
  constructor(private readonly notices: AdminSystemNoticesService) {}

  @Get()
  @ApiOperation({ summary: 'Admin system notice list' })
  @ApiResponse({ status: 200, description: 'System notice list' })
  list(@Req() req: AdminRequest, @Query('title') title?: string) {
    return this.notices.list({ title }, requireAdminUser(req));
  }

  @Post()
  @ApiOperation({ summary: 'Create system notice' })
  @ApiResponse({ status: 201, description: 'Created system notice' })
  create(@Req() req: AdminRequest, @Body() body: unknown) {
    return this.notices.create(body, requireAdminUser(req));
  }

  @Patch(':noticeId')
  @ApiOperation({ summary: 'Update system notice' })
  @ApiResponse({ status: 200, description: 'Updated system notice' })
  update(@Req() req: AdminRequest, @Param('noticeId') noticeId: string, @Body() body: unknown) {
    return this.notices.update(noticeId, body, requireAdminUser(req));
  }

  @Delete(':noticeId')
  @ApiOperation({ summary: 'Delete system notice' })
  @ApiResponse({ status: 200, description: 'Deleted system notice' })
  delete(@Req() req: AdminRequest, @Param('noticeId') noticeId: string) {
    return this.notices.delete(noticeId, requireAdminUser(req));
  }
}
