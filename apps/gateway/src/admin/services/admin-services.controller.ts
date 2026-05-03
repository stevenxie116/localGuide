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

import { AdminServicesService } from './admin-services.service';

type AdminRequest = {
  user?: AuthUser;
};

function requireAdminUser(req: AdminRequest): AuthUser {
  if (!req.user) {
    throw new UnauthorizedException('Admin user missing after JwtAuthGuard');
  }
  return req.user;
}

@ApiTags('admin-services')
@Controller('admin/services')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('admin', 'operator')
export class AdminServicesController {
  constructor(private readonly services: AdminServicesService) {}

  @Get()
  @ApiOperation({ summary: 'Admin service list' })
  @ApiResponse({ status: 200, description: 'Service list' })
  list(
    @Req() req: AdminRequest,
    @Query('serviceName') serviceName?: string,
    @Query('categoryId') categoryId?: string,
    @Query('visible') visible?: string,
  ) {
    return this.services.list({ serviceName, categoryId, visible }, requireAdminUser(req));
  }

  @Get(':serviceId')
  @ApiOperation({ summary: 'Admin service detail' })
  @ApiResponse({ status: 200, description: 'Service detail' })
  detail(@Req() req: AdminRequest, @Param('serviceId') serviceId: string) {
    return this.services.detail(serviceId, requireAdminUser(req));
  }

  @Post()
  @ApiOperation({ summary: 'Create service' })
  @ApiResponse({ status: 201, description: 'Created service' })
  create(@Req() req: AdminRequest, @Body() body: unknown) {
    return this.services.create(body, requireAdminUser(req));
  }

  @Patch(':serviceId')
  @ApiOperation({ summary: 'Update service' })
  @ApiResponse({ status: 200, description: 'Updated service' })
  update(@Req() req: AdminRequest, @Param('serviceId') serviceId: string, @Body() body: unknown) {
    return this.services.update(serviceId, body, requireAdminUser(req));
  }

  @Delete(':serviceId')
  @ApiOperation({ summary: 'Delete service' })
  @ApiResponse({ status: 200, description: 'Deleted service' })
  delete(@Req() req: AdminRequest, @Param('serviceId') serviceId: string) {
    return this.services.delete(serviceId, requireAdminUser(req));
  }
}
