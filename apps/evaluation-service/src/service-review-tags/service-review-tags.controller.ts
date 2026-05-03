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

import { CreateServiceReviewTagRequestDto } from './dto/create-service-review-tag.request.dto';
import { ServiceReviewTagQueryDto } from './dto/service-review-tag-query.dto';
import { UpdateServiceReviewTagRequestDto } from './dto/update-service-review-tag.request.dto';
import { ServiceReviewTagsService } from './service-review-tags.service';

@ApiTags('service-review-tags')
@ApiBearerAuth('JWT')
@Controller('admin/service-review-tags')
@UseGuards(HeaderUserGuard, RolesGuard)
@Roles('admin', 'operator')
export class ServiceReviewTagsController {
  constructor(private readonly tags: ServiceReviewTagsService) {}

  @Get()
  @ApiOperation({ summary: 'Admin service review tag list' })
  @ApiResponse({ status: 200, description: 'Service review tag list' })
  list(@Query() query: ServiceReviewTagQueryDto) {
    return this.tags.adminList(query);
  }

  @Post()
  @ApiOperation({ summary: 'Create service review tag' })
  @ApiResponse({ status: 201, description: 'Created service review tag' })
  create(@Body() body: CreateServiceReviewTagRequestDto) {
    return this.tags.create(body);
  }

  @Patch(':tagId')
  @ApiOperation({ summary: 'Update service review tag' })
  @ApiResponse({ status: 200, description: 'Updated service review tag' })
  update(@Param('tagId') tagId: string, @Body() body: UpdateServiceReviewTagRequestDto) {
    return this.tags.update(tagId, body);
  }

  @Delete(':tagId')
  @ApiOperation({ summary: 'Delete service review tag' })
  @ApiResponse({ status: 200, description: 'Deleted service review tag' })
  delete(@Param('tagId') tagId: string) {
    return this.tags.delete(tagId);
  }
}
