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

import { AdminAdBannersService } from './admin-ad-banners.service';

type AdminRequest = {
  user?: AuthUser;
};

function requireAdminUser(req: AdminRequest): AuthUser {
  if (!req.user) {
    throw new UnauthorizedException('Admin user missing after JwtAuthGuard');
  }
  return req.user;
}

@ApiTags('admin-ad-banners')
@Controller('admin/ads/banners')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('admin', 'operator')
export class AdminAdBannersController {
  constructor(private readonly banners: AdminAdBannersService) {}

  @Get()
  @ApiOperation({ summary: 'Admin ad banner list' })
  @ApiResponse({ status: 200, description: 'Ad banner list' })
  list(@Req() req: AdminRequest, @Query('title') title?: string) {
    return this.banners.list({ title }, requireAdminUser(req));
  }

  @Post()
  @ApiOperation({ summary: 'Create ad banner' })
  @ApiResponse({ status: 201, description: 'Created ad banner' })
  create(@Req() req: AdminRequest, @Body() body: unknown) {
    return this.banners.create(body, requireAdminUser(req));
  }

  @Patch(':bannerId')
  @ApiOperation({ summary: 'Update ad banner' })
  @ApiResponse({ status: 200, description: 'Updated ad banner' })
  update(@Req() req: AdminRequest, @Param('bannerId') bannerId: string, @Body() body: unknown) {
    return this.banners.update(bannerId, body, requireAdminUser(req));
  }

  @Delete(':bannerId')
  @ApiOperation({ summary: 'Delete ad banner' })
  @ApiResponse({ status: 200, description: 'Deleted ad banner' })
  delete(@Req() req: AdminRequest, @Param('bannerId') bannerId: string) {
    return this.banners.delete(bannerId, requireAdminUser(req));
  }
}
