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

import { BindServicesRequestDto } from './dto/bind-services.request.dto';
import { CreateEscortRequestDto } from './dto/create-escort.request.dto';
import { EscortQueryDto } from './dto/escort-query.dto';
import { UpdateEscortRequestDto } from './dto/update-escort.request.dto';
import { EscortsService } from './escorts.service';

@ApiTags('escorts')
@ApiBearerAuth('JWT')
@Controller('admin/escorts')
@UseGuards(HeaderUserGuard, RolesGuard)
@Roles('admin', 'operator')
export class EscortsController {
  constructor(private readonly escorts: EscortsService) {}

  @Get()
  @ApiOperation({ summary: 'Admin escort list' })
  @ApiResponse({ status: 200, description: 'Escort list' })
  list(@Query() query: EscortQueryDto) {
    return this.escorts.list(query);
  }

  @Get('categories')
  @ApiOperation({ summary: 'Talent service category admission standards' })
  @ApiResponse({ status: 200, description: 'Talent categories' })
  categories() {
    return this.escorts.categories();
  }

  @Get('operation-overview')
  @ApiOperation({ summary: 'Admin escort operation overview' })
  @ApiResponse({ status: 200, description: 'Escort operation overview' })
  operationOverview() {
    return this.escorts.operationOverview();
  }

  @Get(':escortId')
  @ApiOperation({ summary: 'Admin escort detail' })
  @ApiResponse({ status: 200, description: 'Escort detail' })
  detail(@Param('escortId') escortId: string) {
    return this.escorts.detail(escortId);
  }

  @Post()
  @ApiOperation({ summary: 'Create escort' })
  @ApiResponse({ status: 201, description: 'Created escort' })
  create(@Body() body: CreateEscortRequestDto) {
    return this.escorts.create(body);
  }

  @Patch(':escortId')
  @ApiOperation({ summary: 'Update escort' })
  @ApiResponse({ status: 200, description: 'Updated escort' })
  update(@Param('escortId') escortId: string, @Body() body: UpdateEscortRequestDto) {
    return this.escorts.update(escortId, body);
  }

  @Patch(':escortId/bind-services')
  @ApiOperation({ summary: 'Bind services to escort' })
  @ApiResponse({ status: 200, description: 'Updated bound services' })
  bindServices(@Param('escortId') escortId: string, @Body() body: BindServicesRequestDto) {
    return this.escorts.bindServices(escortId, body.serviceIds);
  }

  @Delete(':escortId')
  @ApiOperation({ summary: 'Delete escort' })
  @ApiResponse({ status: 200, description: 'Deleted escort' })
  delete(@Param('escortId') escortId: string) {
    return this.escorts.delete(escortId);
  }
}
