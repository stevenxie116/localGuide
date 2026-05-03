import { HeaderUserGuard, Roles, RolesGuard } from '@helpplay/auth';
import { Controller, Get, Param, Patch, Query, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';

import { DistressNotificationsService } from './distress-notifications.service';
import { DistressNotificationQueryDto } from './dto/distress-notification-query.dto';

@ApiTags('distress-notifications')
@ApiBearerAuth('JWT')
@Controller('admin/notifications/distress-alerts')
@UseGuards(HeaderUserGuard, RolesGuard)
@Roles('admin', 'operator')
export class DistressNotificationsController {
  constructor(private readonly notifications: DistressNotificationsService) {}

  @Get()
  @ApiOperation({ summary: 'Admin distress notification list' })
  @ApiResponse({ status: 200, description: 'Distress notification list' })
  list(@Query() query: DistressNotificationQueryDto) {
    return this.notifications.list(query);
  }

  @Patch(':notificationId/read')
  @ApiOperation({ summary: 'Mark distress notification as read' })
  @ApiResponse({ status: 200, description: 'Marked distress notification as read' })
  markRead(@Param('notificationId') notificationId: string) {
    return this.notifications.markRead(notificationId);
  }
}
