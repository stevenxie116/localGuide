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

import { AdminDistributorsService } from './admin-distributors.service';

type AdminRequest = {
  user?: AuthUser;
};

function requireAdminUser(req: AdminRequest): AuthUser {
  if (!req.user) {
    throw new UnauthorizedException('Admin user missing after JwtAuthGuard');
  }
  return req.user;
}

@ApiTags('admin-distributors')
@Controller('admin/distributors')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('admin', 'operator')
export class AdminDistributorsController {
  constructor(private readonly distributors: AdminDistributorsService) {}

  @Get()
  @ApiOperation({ summary: 'Admin distributor list' })
  @ApiResponse({ status: 200, description: 'Distributor list' })
  list(
    @Req() req: AdminRequest,
    @Query('keyword') keyword?: string,
    @Query('agencyKeyword') agencyKeyword?: string,
    @Query('city') city?: string,
    @Query('disabled') disabled?: string,
    @Query('cooperationFrom') cooperationFrom?: string,
    @Query('cooperationTo') cooperationTo?: string,
  ) {
    return this.distributors.list(
      {
        agencyKeyword,
        city,
        cooperationFrom,
        cooperationTo,
        disabled,
        keyword,
      },
      requireAdminUser(req),
    );
  }

  @Get(':distributorId')
  @ApiOperation({ summary: 'Admin distributor detail' })
  @ApiResponse({ status: 200, description: 'Distributor detail' })
  detail(@Req() req: AdminRequest, @Param('distributorId') distributorId: string) {
    return this.distributors.detail(distributorId, requireAdminUser(req));
  }

  @Post()
  @ApiOperation({ summary: 'Create distributor' })
  @ApiResponse({ status: 201, description: 'Created distributor' })
  create(@Req() req: AdminRequest, @Body() body: unknown) {
    return this.distributors.create(body, requireAdminUser(req));
  }

  @Patch(':distributorId')
  @ApiOperation({ summary: 'Update distributor' })
  @ApiResponse({ status: 200, description: 'Updated distributor' })
  update(
    @Req() req: AdminRequest,
    @Param('distributorId') distributorId: string,
    @Body() body: unknown,
  ) {
    return this.distributors.update(distributorId, body, requireAdminUser(req));
  }

  @Patch(':distributorId/status')
  @ApiOperation({ summary: 'Toggle distributor status' })
  @ApiResponse({ status: 200, description: 'Updated distributor status' })
  toggleStatus(
    @Req() req: AdminRequest,
    @Param('distributorId') distributorId: string,
    @Body() body: unknown,
  ) {
    return this.distributors.toggleStatus(distributorId, body, requireAdminUser(req));
  }

  @Delete(':distributorId')
  @ApiOperation({ summary: 'Delete distributor' })
  @ApiResponse({ status: 200, description: 'Deleted distributor' })
  delete(@Req() req: AdminRequest, @Param('distributorId') distributorId: string) {
    return this.distributors.delete(distributorId, requireAdminUser(req));
  }
}
