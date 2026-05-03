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

import { AdminDynamicPostsService } from './admin-dynamic-posts.service';

type AdminRequest = {
  user?: AuthUser;
};

function requireAdminUser(req: AdminRequest): AuthUser {
  if (!req.user) {
    throw new UnauthorizedException('Admin user missing after JwtAuthGuard');
  }
  return req.user;
}

@ApiTags('admin-dynamic-posts')
@Controller('admin/dynamics/posts')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('admin', 'operator')
export class AdminDynamicPostsController {
  constructor(private readonly dynamicPosts: AdminDynamicPostsService) {}

  @Get()
  @ApiOperation({ summary: 'Admin dynamic post overview' })
  @ApiResponse({ status: 200, description: 'Dynamic post overview' })
  overview(
    @Req() req: AdminRequest,
    @Query('dynamicType') dynamicType?: string,
    @Query('dataType') dataType?: string,
    @Query('auditStatus') auditStatus?: string,
  ) {
    return this.dynamicPosts.overview(
      {
        auditStatus,
        dataType,
        dynamicType,
      },
      requireAdminUser(req),
    );
  }

  @Post('virtual')
  @ApiOperation({ summary: 'Create virtual dynamic post' })
  @ApiResponse({ status: 201, description: 'Created virtual dynamic post' })
  createVirtual(@Req() req: AdminRequest, @Body() body: unknown) {
    return this.dynamicPosts.createVirtual(body, requireAdminUser(req));
  }

  @Patch(':postId/audit')
  @ApiOperation({ summary: 'Audit dynamic post' })
  @ApiResponse({ status: 200, description: 'Updated dynamic post audit status' })
  audit(@Req() req: AdminRequest, @Param('postId') postId: string, @Body() body: unknown) {
    return this.dynamicPosts.audit(postId, body, requireAdminUser(req));
  }

  @Patch(':postId/recommend')
  @ApiOperation({ summary: 'Toggle dynamic post recommend state' })
  @ApiResponse({ status: 200, description: 'Updated dynamic post recommend state' })
  toggleRecommend(
    @Req() req: AdminRequest,
    @Param('postId') postId: string,
    @Body() body: unknown,
  ) {
    return this.dynamicPosts.toggleRecommend(postId, body, requireAdminUser(req));
  }

  @Delete(':postId')
  @ApiOperation({ summary: 'Delete dynamic post' })
  @ApiResponse({ status: 200, description: 'Deleted dynamic post' })
  delete(@Req() req: AdminRequest, @Param('postId') postId: string) {
    return this.dynamicPosts.delete(postId, requireAdminUser(req));
  }
}
