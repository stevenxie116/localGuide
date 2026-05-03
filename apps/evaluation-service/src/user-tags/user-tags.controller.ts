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

import { CreateUserTagRequestDto } from './dto/create-user-tag.request.dto';
import { UserTagQueryDto } from './dto/service-user-tag-query.dto';
import { UpdateUserTagRequestDto } from './dto/update-user-tag.request.dto';
import { UserTagsService } from './user-tags.service';

@ApiTags('user-tags')
@ApiBearerAuth('JWT')
@Controller('admin/user-tags')
@UseGuards(HeaderUserGuard, RolesGuard)
@Roles('admin', 'operator')
export class UserTagsController {
  constructor(private readonly tags: UserTagsService) {}

  @Get()
  @ApiOperation({ summary: 'Admin user tag list' })
  @ApiResponse({ status: 200, description: 'User tag list' })
  list(@Query() query: UserTagQueryDto) {
    return this.tags.adminList(query);
  }

  @Post()
  @ApiOperation({ summary: 'Create user tag' })
  @ApiResponse({ status: 201, description: 'Created user tag' })
  create(@Body() body: CreateUserTagRequestDto) {
    return this.tags.create(body);
  }

  @Patch(':tagId')
  @ApiOperation({ summary: 'Update user tag' })
  @ApiResponse({ status: 200, description: 'Updated user tag' })
  update(@Param('tagId') tagId: string, @Body() body: UpdateUserTagRequestDto) {
    return this.tags.update(tagId, body);
  }

  @Delete(':tagId')
  @ApiOperation({ summary: 'Delete user tag' })
  @ApiResponse({ status: 200, description: 'Deleted user tag' })
  delete(@Param('tagId') tagId: string) {
    return this.tags.delete(tagId);
  }
}
