import { AuthUser, JwtAuthGuard, Roles, RolesGuard } from '@helpplay/auth';
import { Controller, Get, Query, Req, UnauthorizedException, UseGuards } from '@nestjs/common';
import { ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';

import { AdminUrgeRecordsService } from './admin-urge-records.service';

type AdminRequest = {
  user?: AuthUser;
};

function requireAdminUser(req: AdminRequest): AuthUser {
  if (!req.user) {
    throw new UnauthorizedException('Admin user missing after JwtAuthGuard');
  }
  return req.user;
}

@ApiTags('admin-urge-records')
@Controller('admin/orders/urge-records')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('admin', 'operator')
export class AdminUrgeRecordsController {
  constructor(private readonly urgeRecords: AdminUrgeRecordsService) {}

  @Get()
  @ApiOperation({ summary: 'Admin urge record list' })
  @ApiResponse({ status: 200, description: 'Urge record list' })
  list(@Req() req: AdminRequest, @Query('orderNo') orderNo?: string) {
    return this.urgeRecords.list({ orderNo }, requireAdminUser(req));
  }
}
