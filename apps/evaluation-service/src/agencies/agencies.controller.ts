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

import { AgenciesService } from './agencies.service';
import { AgencyQueryDto } from './dto/agency-query.dto';
import { CreateAgencyRequestDto } from './dto/create-agency.request.dto';
import { ToggleAgencyStatusRequestDto } from './dto/toggle-agency-status.request.dto';
import { UpdateAgencyRequestDto } from './dto/update-agency.request.dto';

@ApiTags('agencies')
@ApiBearerAuth('JWT')
@Controller('admin/agencies')
@UseGuards(HeaderUserGuard, RolesGuard)
@Roles('admin', 'operator')
export class AgenciesController {
  constructor(private readonly agencies: AgenciesService) {}

  @Get()
  @ApiOperation({ summary: 'Admin agency list' })
  @ApiResponse({ status: 200, description: 'Agency list' })
  list(@Query() query: AgencyQueryDto) {
    return this.agencies.list(query);
  }

  @Get(':agencyId')
  @ApiOperation({ summary: 'Admin agency detail' })
  @ApiResponse({ status: 200, description: 'Agency detail' })
  detail(@Param('agencyId') agencyId: string) {
    return this.agencies.detail(agencyId);
  }

  @Post()
  @ApiOperation({ summary: 'Create agency' })
  @ApiResponse({ status: 201, description: 'Created agency' })
  create(@Body() body: CreateAgencyRequestDto) {
    return this.agencies.create(body);
  }

  @Patch(':agencyId')
  @ApiOperation({ summary: 'Update agency' })
  @ApiResponse({ status: 200, description: 'Updated agency' })
  update(@Param('agencyId') agencyId: string, @Body() body: UpdateAgencyRequestDto) {
    return this.agencies.update(agencyId, body);
  }

  @Patch(':agencyId/status')
  @ApiOperation({ summary: 'Toggle agency status' })
  @ApiResponse({ status: 200, description: 'Updated agency status' })
  toggleStatus(@Param('agencyId') agencyId: string, @Body() body: ToggleAgencyStatusRequestDto) {
    return this.agencies.toggleStatus(agencyId, body);
  }

  @Delete(':agencyId')
  @ApiOperation({ summary: 'Delete agency' })
  @ApiResponse({ status: 200, description: 'Deleted agency' })
  delete(@Param('agencyId') agencyId: string) {
    return this.agencies.delete(agencyId);
  }
}
