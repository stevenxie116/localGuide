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

import { AdBannersService } from './ad-banners.service';
import { AdBannerQueryDto } from './dto/ad-banner-query.dto';
import { CreateAdBannerRequestDto } from './dto/create-ad-banner.request.dto';
import { UpdateAdBannerRequestDto } from './dto/update-ad-banner.request.dto';

@ApiTags('ad-banners')
@ApiBearerAuth('JWT')
@Controller('admin/ads/banners')
@UseGuards(HeaderUserGuard, RolesGuard)
@Roles('admin', 'operator')
export class AdBannersController {
  constructor(private readonly banners: AdBannersService) {}

  @Get()
  @ApiOperation({ summary: 'Admin ad banner list' })
  @ApiResponse({ status: 200, description: 'Ad banner list' })
  list(@Query() query: AdBannerQueryDto) {
    return this.banners.adminList(query);
  }

  @Post()
  @ApiOperation({ summary: 'Create ad banner' })
  @ApiResponse({ status: 201, description: 'Created ad banner' })
  create(@Body() body: CreateAdBannerRequestDto) {
    return this.banners.create(body);
  }

  @Patch(':bannerId')
  @ApiOperation({ summary: 'Update ad banner' })
  @ApiResponse({ status: 200, description: 'Updated ad banner' })
  update(@Param('bannerId') bannerId: string, @Body() body: UpdateAdBannerRequestDto) {
    return this.banners.update(bannerId, body);
  }

  @Delete(':bannerId')
  @ApiOperation({ summary: 'Delete ad banner' })
  @ApiResponse({ status: 200, description: 'Deleted ad banner' })
  delete(@Param('bannerId') bannerId: string) {
    return this.banners.delete(bannerId);
  }
}
