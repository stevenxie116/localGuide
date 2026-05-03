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

import { ArticlesService } from './articles.service';
import { ArticleQueryDto } from './dto/article-query.dto';
import { CreateArticleRequestDto } from './dto/create-article.request.dto';
import { UpdateArticleRequestDto } from './dto/update-article.request.dto';

@ApiTags('articles')
@ApiBearerAuth('JWT')
@Controller('admin/notifications/articles')
@UseGuards(HeaderUserGuard, RolesGuard)
@Roles('admin', 'operator')
export class ArticlesController {
  constructor(private readonly articles: ArticlesService) {}

  @Get()
  @ApiOperation({ summary: 'Admin article list' })
  @ApiResponse({ status: 200, description: 'Article list' })
  list(@Query() query: ArticleQueryDto) {
    return this.articles.adminList(query);
  }

  @Get(':articleId')
  @ApiOperation({ summary: 'Admin article detail' })
  @ApiResponse({ status: 200, description: 'Article detail' })
  detail(@Param('articleId') articleId: string) {
    return this.articles.detail(articleId);
  }

  @Post()
  @ApiOperation({ summary: 'Create article' })
  @ApiResponse({ status: 201, description: 'Created article' })
  create(@Body() body: CreateArticleRequestDto) {
    return this.articles.create(body);
  }

  @Patch(':articleId')
  @ApiOperation({ summary: 'Update article' })
  @ApiResponse({ status: 200, description: 'Updated article' })
  update(@Param('articleId') articleId: string, @Body() body: UpdateArticleRequestDto) {
    return this.articles.update(articleId, body);
  }

  @Delete(':articleId')
  @ApiOperation({ summary: 'Delete article' })
  @ApiResponse({ status: 200, description: 'Deleted article' })
  delete(@Param('articleId') articleId: string) {
    return this.articles.delete(articleId);
  }
}
