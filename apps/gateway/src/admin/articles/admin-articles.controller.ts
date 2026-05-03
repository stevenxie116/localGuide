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

import { AdminArticlesService } from './admin-articles.service';

type AdminRequest = {
  user?: AuthUser;
};

function requireAdminUser(req: AdminRequest): AuthUser {
  if (!req.user) {
    throw new UnauthorizedException('Admin user missing after JwtAuthGuard');
  }
  return req.user;
}

@ApiTags('admin-articles')
@Controller('admin/notifications/articles')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('admin', 'operator')
export class AdminArticlesController {
  constructor(private readonly articles: AdminArticlesService) {}

  @Get()
  @ApiOperation({ summary: 'Admin article list' })
  @ApiResponse({ status: 200, description: 'Article list' })
  list(
    @Req() req: AdminRequest,
    @Query('title') title?: string,
    @Query('categoryName') categoryName?: string,
    @Query('visible') visible?: string,
  ) {
    return this.articles.list({ title, categoryName, visible }, requireAdminUser(req));
  }

  @Get(':articleId')
  @ApiOperation({ summary: 'Admin article detail' })
  @ApiResponse({ status: 200, description: 'Article detail' })
  detail(@Req() req: AdminRequest, @Param('articleId') articleId: string) {
    return this.articles.detail(articleId, requireAdminUser(req));
  }

  @Post()
  @ApiOperation({ summary: 'Create article' })
  @ApiResponse({ status: 201, description: 'Created article' })
  create(@Req() req: AdminRequest, @Body() body: unknown) {
    return this.articles.create(body, requireAdminUser(req));
  }

  @Patch(':articleId')
  @ApiOperation({ summary: 'Update article' })
  @ApiResponse({ status: 200, description: 'Updated article' })
  update(@Req() req: AdminRequest, @Param('articleId') articleId: string, @Body() body: unknown) {
    return this.articles.update(articleId, body, requireAdminUser(req));
  }

  @Delete(':articleId')
  @ApiOperation({ summary: 'Delete article' })
  @ApiResponse({ status: 200, description: 'Deleted article' })
  delete(@Req() req: AdminRequest, @Param('articleId') articleId: string) {
    return this.articles.delete(articleId, requireAdminUser(req));
  }
}
