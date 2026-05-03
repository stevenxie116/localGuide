import { JwtAuthGuard, Roles, RolesGuard } from '@helpplay/auth';
import { Controller, Get, UseGuards } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';

import { AdminSystemService } from './admin-system.service';

@ApiTags('admin-system')
@Controller('admin/system')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('admin', 'operator')
export class AdminSystemController {
  constructor(private readonly systemService: AdminSystemService) {}

  @Get('config-overview')
  @ApiOperation({ summary: 'Admin system config overview' })
  configOverview() {
    return this.systemService.configOverview();
  }

  @Get('service-configs')
  @ApiOperation({ summary: 'Admin service configs' })
  serviceConfigs() {
    return this.systemService.serviceConfigs();
  }

  @Get('dictionaries')
  @ApiOperation({ summary: 'Admin dictionaries' })
  dictionaries() {
    return this.systemService.dictionaries();
  }

  @Get('message-templates')
  @ApiOperation({ summary: 'Admin message templates' })
  messageTemplates() {
    return this.systemService.messageTemplates();
  }

  @Get('accounts')
  @ApiOperation({ summary: 'Admin accounts' })
  accounts() {
    return this.systemService.adminAccounts();
  }
}
