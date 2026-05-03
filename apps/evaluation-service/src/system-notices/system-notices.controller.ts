import { HeaderUserGuard, Roles, RolesGuard } from '@helpplay/auth';
import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';

import { CreateSystemNoticeRequestDto } from './dto/create-system-notice.request.dto';
import { SystemNoticeQueryDto } from './dto/system-notice-query.dto';
import { UpdateSystemNoticeRequestDto } from './dto/update-system-notice.request.dto';
import { SystemNoticesService } from './system-notices.service';

@ApiTags('system-notices')
@ApiBearerAuth('JWT')
@Controller('admin/ads/system-notices')
@UseGuards(HeaderUserGuard, RolesGuard)
@Roles('admin', 'operator')
export class SystemNoticesController {
  constructor(private readonly notices: SystemNoticesService) {}

  @Get()
  @ApiOperation({ summary: 'Admin system notice list' })
  @ApiResponse({ status: 200, description: 'System notice list' })
  list(@Query() query: SystemNoticeQueryDto) {
    return this.notices.adminList(query);
  }

  @Post()
  @ApiOperation({ summary: 'Create system notice' })
  @ApiResponse({ status: 201, description: 'Created system notice' })
  create(@Body() body: CreateSystemNoticeRequestDto) {
    return this.notices.create(body);
  }

  @Patch(':noticeId')
  @ApiOperation({ summary: 'Update system notice' })
  @ApiResponse({ status: 200, description: 'Updated system notice' })
  update(@Param('noticeId') noticeId: string, @Body() body: UpdateSystemNoticeRequestDto) {
    return this.notices.update(noticeId, body);
  }

  @Delete(':noticeId')
  @ApiOperation({ summary: 'Delete system notice' })
  @ApiResponse({ status: 200, description: 'Deleted system notice' })
  delete(@Param('noticeId') noticeId: string) {
    return this.notices.delete(noticeId);
  }
}
