import { JwtAuthGuard, Roles, RolesGuard } from '@helpplay/auth';
import { Controller, Get, Query, UseGuards } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';

import { AdminAuditService } from './admin-audit.service';

@ApiTags('admin-audit')
@Controller('admin/audit')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('admin', 'operator')
export class AdminAuditController {
  constructor(private readonly auditService: AdminAuditService) {}

  @Get('media')
  @ApiOperation({ summary: 'Avatar and album audit list' })
  media(@Query('status') status?: string) {
    return this.auditService.media(status);
  }

  @Get('texts')
  @ApiOperation({ summary: 'Profile text audit list' })
  text(@Query('status') status?: string) {
    return this.auditService.text(status);
  }

  @Get('chats')
  @ApiOperation({ summary: 'Realtime chat monitor alerts' })
  chat(@Query('status') status?: string) {
    return this.auditService.chat(status);
  }

  @Get('reviews')
  @ApiOperation({ summary: 'Review content audit list' })
  reviews(@Query('status') status?: string) {
    return this.auditService.reviews(status);
  }

  @Get('reports')
  @ApiOperation({ summary: 'User report handling center' })
  reports(@Query('category') category?: string, @Query('status') status?: string) {
    return this.auditService.reports(category, status);
  }

  @Get('rules')
  @ApiOperation({ summary: 'Audit rule configuration' })
  rules() {
    return this.auditService.rules();
  }
}
