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

import { AdminEscortsService } from './admin-escorts.service';

type AdminRequest = {
  user?: AuthUser;
};

function requireAdminUser(req: AdminRequest): AuthUser {
  if (!req.user) {
    throw new UnauthorizedException('Admin user missing after JwtAuthGuard');
  }
  return req.user;
}

@ApiTags('admin-escorts')
@Controller('admin/escorts')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('admin', 'operator')
export class AdminEscortsController {
  constructor(private readonly escorts: AdminEscortsService) {}

  @Get()
  @ApiOperation({ summary: 'Admin escort list' })
  @ApiResponse({ status: 200, description: 'Escort list' })
  list(
    @Req() req: AdminRequest,
    @Query('keyword') keyword?: string,
    @Query('reviewStatus') reviewStatus?: string,
    @Query('receivingStatus') receivingStatus?: string,
    @Query('category') category?: string,
    @Query('city') city?: string,
    @Query('agentName') agentName?: string,
    @Query('distributorName') distributorName?: string,
    @Query('phone') phone?: string,
    @Query('name') name?: string,
    @Query('accountStatus') accountStatus?: string,
  ) {
    return this.escorts.list(
      {
        keyword,
        reviewStatus,
        receivingStatus,
        category,
        city,
        agentName,
        distributorName,
        phone,
        name,
        accountStatus,
      },
      requireAdminUser(req),
    );
  }

  @Get('categories')
  @ApiOperation({ summary: 'Talent service category admission standards' })
  categories(@Req() req: AdminRequest) {
    return this.escorts.categories(requireAdminUser(req));
  }

  @Get('operation-overview')
  @ApiOperation({ summary: 'Admin escort operation overview' })
  operationOverview(@Req() req: AdminRequest) {
    return this.escorts.operationOverview(requireAdminUser(req));
  }

  @Get(':escortId')
  @ApiOperation({ summary: 'Admin escort detail' })
  @ApiResponse({ status: 200, description: 'Escort detail' })
  detail(@Req() req: AdminRequest, @Param('escortId') escortId: string) {
    return this.escorts.detail(escortId, requireAdminUser(req));
  }

  @Post()
  @ApiOperation({ summary: 'Create escort' })
  @ApiResponse({ status: 201, description: 'Created escort' })
  create(@Req() req: AdminRequest, @Body() body: unknown) {
    return this.escorts.create(body, requireAdminUser(req));
  }

  @Patch(':escortId')
  @ApiOperation({ summary: 'Update escort' })
  @ApiResponse({ status: 200, description: 'Updated escort' })
  update(@Req() req: AdminRequest, @Param('escortId') escortId: string, @Body() body: unknown) {
    return this.escorts.update(escortId, body, requireAdminUser(req));
  }

  @Patch(':escortId/bind-services')
  @ApiOperation({ summary: 'Bind services to escort' })
  @ApiResponse({ status: 200, description: 'Updated bound services' })
  bindServices(
    @Req() req: AdminRequest,
    @Param('escortId') escortId: string,
    @Body() body: unknown,
  ) {
    return this.escorts.bindServices(escortId, body, requireAdminUser(req));
  }

  @Delete(':escortId')
  @ApiOperation({ summary: 'Delete escort' })
  @ApiResponse({ status: 200, description: 'Deleted escort' })
  delete(@Req() req: AdminRequest, @Param('escortId') escortId: string) {
    return this.escorts.delete(escortId, requireAdminUser(req));
  }
}
