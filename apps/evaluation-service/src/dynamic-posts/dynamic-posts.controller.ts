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

import { AuditDynamicPostRequestDto } from './dto/audit-dynamic-post.request.dto';
import { CreateVirtualDynamicPostRequestDto } from './dto/create-virtual-dynamic-post.request.dto';
import { DynamicPostQueryDto } from './dto/dynamic-post-query.dto';
import { ToggleRecommendDynamicPostRequestDto } from './dto/toggle-recommend-dynamic-post.request.dto';
import { DynamicPostsService } from './dynamic-posts.service';

@ApiTags('dynamic-posts')
@ApiBearerAuth('JWT')
@Controller('admin/dynamics/posts')
@UseGuards(HeaderUserGuard, RolesGuard)
@Roles('admin', 'operator')
export class DynamicPostsController {
  constructor(private readonly dynamicPosts: DynamicPostsService) {}

  @Get()
  @ApiOperation({ summary: 'Admin dynamic post overview' })
  @ApiResponse({ status: 200, description: 'Dynamic post overview' })
  overview(@Query() query: DynamicPostQueryDto) {
    return this.dynamicPosts.adminOverview(query);
  }

  @Post('virtual')
  @ApiOperation({ summary: 'Create virtual dynamic post' })
  @ApiResponse({ status: 201, description: 'Created virtual dynamic post' })
  createVirtual(@Body() body: CreateVirtualDynamicPostRequestDto) {
    return this.dynamicPosts.createVirtual(body);
  }

  @Patch(':postId/audit')
  @ApiOperation({ summary: 'Audit dynamic post' })
  @ApiResponse({ status: 200, description: 'Updated dynamic post audit status' })
  audit(@Param('postId') postId: string, @Body() body: AuditDynamicPostRequestDto) {
    return this.dynamicPosts.audit(postId, body);
  }

  @Patch(':postId/recommend')
  @ApiOperation({ summary: 'Toggle dynamic post recommend state' })
  @ApiResponse({ status: 200, description: 'Updated dynamic post recommend state' })
  toggleRecommend(
    @Param('postId') postId: string,
    @Body() body: ToggleRecommendDynamicPostRequestDto,
  ) {
    return this.dynamicPosts.toggleRecommend(postId, body);
  }

  @Delete(':postId')
  @ApiOperation({ summary: 'Delete dynamic post' })
  @ApiResponse({ status: 200, description: 'Deleted dynamic post' })
  delete(@Param('postId') postId: string) {
    return this.dynamicPosts.delete(postId);
  }
}
