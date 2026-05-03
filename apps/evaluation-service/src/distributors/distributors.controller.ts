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

import { DistributorsService } from './distributors.service';
import { CreateDistributorRequestDto } from './dto/create-distributor.request.dto';
import { DistributorQueryDto } from './dto/distributor-query.dto';
import { ToggleDistributorStatusRequestDto } from './dto/toggle-distributor-status.request.dto';
import { UpdateDistributorRequestDto } from './dto/update-distributor.request.dto';

@ApiTags('distributors')
@ApiBearerAuth('JWT')
@Controller('admin/distributors')
@UseGuards(HeaderUserGuard, RolesGuard)
@Roles('admin', 'operator')
export class DistributorsController {
  constructor(private readonly distributors: DistributorsService) {}

  @Get()
  @ApiOperation({ summary: 'Admin distributor list' })
  @ApiResponse({ status: 200, description: 'Distributor list' })
  list(@Query() query: DistributorQueryDto) {
    return this.distributors.list(query);
  }

  @Get(':distributorId')
  @ApiOperation({ summary: 'Admin distributor detail' })
  @ApiResponse({ status: 200, description: 'Distributor detail' })
  detail(@Param('distributorId') distributorId: string) {
    return this.distributors.detail(distributorId);
  }

  @Post()
  @ApiOperation({ summary: 'Create distributor' })
  @ApiResponse({ status: 201, description: 'Created distributor' })
  create(@Body() body: CreateDistributorRequestDto) {
    return this.distributors.create(body);
  }

  @Patch(':distributorId')
  @ApiOperation({ summary: 'Update distributor' })
  @ApiResponse({ status: 200, description: 'Updated distributor' })
  update(@Param('distributorId') distributorId: string, @Body() body: UpdateDistributorRequestDto) {
    return this.distributors.update(distributorId, body);
  }

  @Patch(':distributorId/status')
  @ApiOperation({ summary: 'Toggle distributor status' })
  @ApiResponse({ status: 200, description: 'Updated distributor status' })
  toggleStatus(
    @Param('distributorId') distributorId: string,
    @Body() body: ToggleDistributorStatusRequestDto,
  ) {
    return this.distributors.toggleStatus(distributorId, body);
  }

  @Delete(':distributorId')
  @ApiOperation({ summary: 'Delete distributor' })
  @ApiResponse({ status: 200, description: 'Deleted distributor' })
  delete(@Param('distributorId') distributorId: string) {
    return this.distributors.delete(distributorId);
  }
}
