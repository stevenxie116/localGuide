import { AuthUser, JwtAuthGuard, Roles, RolesGuard } from '@helpplay/auth';
import {
  Controller,
  Delete,
  Get,
  Param,
  Query,
  Req,
  UnauthorizedException,
  UseGuards,
} from '@nestjs/common';
import { ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';

import { AdminBrowsingRecordsService } from './admin-browsing-records.service';

type AdminRequest = {
  user?: AuthUser;
};

function requireAdminUser(req: AdminRequest): AuthUser {
  if (!req.user) {
    throw new UnauthorizedException('Admin user missing after JwtAuthGuard');
  }
  return req.user;
}

@ApiTags('admin-browsing-records')
@Controller('admin/dynamics/browsing-records')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('admin', 'operator')
export class AdminBrowsingRecordsController {
  constructor(private readonly browsingRecords: AdminBrowsingRecordsService) {}

  @Get()
  @ApiOperation({ summary: 'Admin browsing record list' })
  @ApiResponse({ status: 200, description: 'Browsing record list' })
  list(@Req() req: AdminRequest, @Query('userKeyword') userKeyword?: string) {
    return this.browsingRecords.list({ userKeyword }, requireAdminUser(req));
  }

  @Delete(':browseRecordId')
  @ApiOperation({ summary: 'Delete browsing record' })
  @ApiResponse({ status: 200, description: 'Deleted browsing record' })
  delete(@Req() req: AdminRequest, @Param('browseRecordId') browseRecordId: string) {
    return this.browsingRecords.delete(browseRecordId, requireAdminUser(req));
  }
}
