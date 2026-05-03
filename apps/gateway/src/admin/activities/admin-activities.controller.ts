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

import { AdminActivitiesService } from './admin-activities.service';

type AdminRequest = {
  user?: AuthUser;
};

function requireAdminUser(req: AdminRequest): AuthUser {
  if (!req.user) {
    throw new UnauthorizedException('Admin user missing after JwtAuthGuard');
  }
  return req.user;
}

@ApiTags('admin-activities')
@Controller('admin/activities')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('admin', 'operator')
export class AdminActivitiesController {
  constructor(private readonly activities: AdminActivitiesService) {}

  @Get()
  @ApiOperation({ summary: 'Admin activity list' })
  @ApiResponse({ status: 200, description: 'Activity list' })
  list(
    @Req() req: AdminRequest,
    @Query('title') title?: string,
    @Query('categoryId') categoryId?: string,
    @Query('auditStatus') auditStatus?: string,
  ) {
    return this.activities.list({ title, categoryId, auditStatus }, requireAdminUser(req));
  }

  @Post()
  @ApiOperation({ summary: 'Create activity' })
  @ApiResponse({ status: 201, description: 'Created activity' })
  create(@Req() req: AdminRequest, @Body() body: unknown) {
    return this.activities.create(body, requireAdminUser(req));
  }

  @Patch(':activityId')
  @ApiOperation({ summary: 'Update activity' })
  @ApiResponse({ status: 200, description: 'Updated activity' })
  update(@Req() req: AdminRequest, @Param('activityId') activityId: string, @Body() body: unknown) {
    return this.activities.update(activityId, body, requireAdminUser(req));
  }

  @Delete(':activityId')
  @ApiOperation({ summary: 'Delete activity' })
  @ApiResponse({ status: 200, description: 'Deleted activity' })
  delete(@Req() req: AdminRequest, @Param('activityId') activityId: string) {
    return this.activities.delete(activityId, requireAdminUser(req));
  }
}
