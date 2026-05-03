import { AuthUser, JwtAuthGuard, Roles, RolesGuard } from '@helpplay/auth';
import {
  Controller,
  Get,
  Param,
  Patch,
  Query,
  Req,
  UnauthorizedException,
  UseGuards,
} from '@nestjs/common';
import { ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';

import { AdminDistressNotificationsService } from './admin-distress-notifications.service';

type AdminRequest = {
  user?: AuthUser;
};

function requireAdminUser(req: AdminRequest): AuthUser {
  if (!req.user) {
    throw new UnauthorizedException('Admin user missing after JwtAuthGuard');
  }
  return req.user;
}

@ApiTags('admin-distress-notifications')
@Controller('admin/notifications/distress-alerts')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('admin', 'operator')
export class AdminDistressNotificationsController {
  constructor(private readonly notifications: AdminDistressNotificationsService) {}

  @Get()
  @ApiOperation({ summary: 'Admin distress notification list' })
  @ApiResponse({ status: 200, description: 'Distress notification list' })
  list(@Req() req: AdminRequest, @Query('readStatus') readStatus?: string) {
    return this.notifications.list({ readStatus }, requireAdminUser(req));
  }

  @Patch(':notificationId/read')
  @ApiOperation({ summary: 'Mark distress notification as read' })
  @ApiResponse({ status: 200, description: 'Marked distress notification as read' })
  markRead(@Req() req: AdminRequest, @Param('notificationId') notificationId: string) {
    return this.notifications.markRead(notificationId, requireAdminUser(req));
  }
}
