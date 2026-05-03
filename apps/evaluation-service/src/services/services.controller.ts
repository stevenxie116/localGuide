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

import { CreateServiceRequestDto } from './dto/create-service.request.dto';
import { ServiceQueryDto } from './dto/service-query.dto';
import { UpdateServiceRequestDto } from './dto/update-service.request.dto';
import { ServicesService } from './services.service';

@ApiTags('services')
@ApiBearerAuth('JWT')
@Controller('admin/services')
@UseGuards(HeaderUserGuard, RolesGuard)
@Roles('admin', 'operator')
export class ServicesController {
  constructor(private readonly services: ServicesService) {}

  @Get()
  @ApiOperation({ summary: 'Admin service list' })
  @ApiResponse({ status: 200, description: 'Service list' })
  list(@Query() query: ServiceQueryDto) {
    return this.services.adminList(query);
  }

  @Get(':serviceId')
  @ApiOperation({ summary: 'Admin service detail' })
  @ApiResponse({ status: 200, description: 'Service detail' })
  detail(@Param('serviceId') serviceId: string) {
    return this.services.detail(serviceId);
  }

  @Post()
  @ApiOperation({ summary: 'Create service' })
  @ApiResponse({ status: 201, description: 'Created service' })
  create(@Body() body: CreateServiceRequestDto) {
    return this.services.create(body);
  }

  @Patch(':serviceId')
  @ApiOperation({ summary: 'Update service' })
  @ApiResponse({ status: 200, description: 'Updated service' })
  update(@Param('serviceId') serviceId: string, @Body() body: UpdateServiceRequestDto) {
    return this.services.update(serviceId, body);
  }

  @Delete(':serviceId')
  @ApiOperation({ summary: 'Delete service' })
  @ApiResponse({ status: 200, description: 'Deleted service' })
  delete(@Param('serviceId') serviceId: string) {
    return this.services.delete(serviceId);
  }
}
