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

import { AdminAgenciesService } from './admin-agencies.service';

type AdminRequest = {
  user?: AuthUser;
};

function requireAdminUser(req: AdminRequest): AuthUser {
  if (!req.user) {
    throw new UnauthorizedException('Admin user missing after JwtAuthGuard');
  }
  return req.user;
}

@ApiTags('admin-agencies')
@Controller('admin/agencies')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('admin', 'operator')
export class AdminAgenciesController {
  constructor(private readonly agencies: AdminAgenciesService) {}

  @Get()
  @ApiOperation({ summary: 'Admin agency list' })
  @ApiResponse({ status: 200, description: 'Agency list' })
  list(
    @Req() req: AdminRequest,
    @Query('name') name?: string,
    @Query('phone') phone?: string,
    @Query('city') city?: string,
    @Query('disabled') disabled?: string,
    @Query('cooperationFrom') cooperationFrom?: string,
    @Query('cooperationTo') cooperationTo?: string,
  ) {
    return this.agencies.list(
      {
        city,
        cooperationFrom,
        cooperationTo,
        disabled,
        name,
        phone,
      },
      requireAdminUser(req),
    );
  }

  @Get(':agencyId')
  @ApiOperation({ summary: 'Admin agency detail' })
  @ApiResponse({ status: 200, description: 'Agency detail' })
  detail(@Req() req: AdminRequest, @Param('agencyId') agencyId: string) {
    return this.agencies.detail(agencyId, requireAdminUser(req));
  }

  @Post()
  @ApiOperation({ summary: 'Create agency' })
  @ApiResponse({ status: 201, description: 'Created agency' })
  create(@Req() req: AdminRequest, @Body() body: unknown) {
    return this.agencies.create(body, requireAdminUser(req));
  }

  @Patch(':agencyId')
  @ApiOperation({ summary: 'Update agency' })
  @ApiResponse({ status: 200, description: 'Updated agency' })
  update(@Req() req: AdminRequest, @Param('agencyId') agencyId: string, @Body() body: unknown) {
    return this.agencies.update(agencyId, body, requireAdminUser(req));
  }

  @Patch(':agencyId/status')
  @ApiOperation({ summary: 'Toggle agency status' })
  @ApiResponse({ status: 200, description: 'Updated agency status' })
  toggleStatus(
    @Req() req: AdminRequest,
    @Param('agencyId') agencyId: string,
    @Body() body: unknown,
  ) {
    return this.agencies.toggleStatus(agencyId, body, requireAdminUser(req));
  }

  @Delete(':agencyId')
  @ApiOperation({ summary: 'Delete agency' })
  @ApiResponse({ status: 200, description: 'Deleted agency' })
  delete(@Req() req: AdminRequest, @Param('agencyId') agencyId: string) {
    return this.agencies.delete(agencyId, requireAdminUser(req));
  }
}
