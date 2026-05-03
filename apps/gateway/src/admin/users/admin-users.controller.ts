import { JwtAuthGuard, Roles, RolesGuard } from '@helpplay/auth';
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
import { ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';

import type {
  CreateMemberLevelPayload,
  CreateRechargePackagePayload,
  UpdateMemberLevelPayload,
  UpdateRechargePackagePayload,
} from '../admin.types';

import { AdminUsersService } from './admin-users.service';

@ApiTags('admin-users')
@Controller('admin/users')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('admin', 'operator')
export class AdminUsersController {
  constructor(private readonly usersService: AdminUsersService) {}

  @Get()
  @ApiOperation({ summary: 'Admin user list' })
  list(
    @Query('keyword') keyword?: string,
    @Query('status') status?: string,
    @Query('registeredFrom') registeredFrom?: string,
    @Query('registeredTo') registeredTo?: string,
    @Query('minOrderCount') minOrderCount?: string,
    @Query('region') region?: string,
    @Query('agentName') agentName?: string,
    @Query('distributorName') distributorName?: string,
    @Query('tag') tag?: string,
    @Query('registerSource') registerSource?: string,
  ) {
    return this.usersService.list({
      keyword,
      status,
      registeredFrom,
      registeredTo,
      minOrderCount,
      region,
      agentName,
      distributorName,
      tag,
      registerSource,
    });
  }

  @Get('operation-overview')
  @ApiOperation({ summary: 'Admin user operation overview' })
  operationOverview() {
    return this.usersService.operationOverview();
  }

  @Get('recharge-packages')
  @ApiOperation({ summary: 'Admin recharge package list' })
  @ApiResponse({ status: 200, description: 'Recharge package list' })
  rechargePackages() {
    return this.usersService.listRechargePackages();
  }

  @Post('recharge-packages')
  @ApiOperation({ summary: 'Create recharge package' })
  @ApiResponse({ status: 201, description: 'Created recharge package' })
  createRechargePackage(@Body() body: unknown) {
    return this.usersService.createRechargePackage(body as CreateRechargePackagePayload);
  }

  @Patch('recharge-packages/:packageId')
  @ApiOperation({ summary: 'Update recharge package' })
  @ApiResponse({ status: 200, description: 'Updated recharge package' })
  updateRechargePackage(@Param('packageId') packageId: string, @Body() body: unknown) {
    return this.usersService.updateRechargePackage(packageId, body as UpdateRechargePackagePayload);
  }

  @Delete('recharge-packages/:packageId')
  @ApiOperation({ summary: 'Delete recharge package' })
  @ApiResponse({ status: 200, description: 'Deleted recharge package' })
  deleteRechargePackage(@Param('packageId') packageId: string) {
    return this.usersService.deleteRechargePackage(packageId);
  }

  @Get('member-levels')
  @ApiOperation({ summary: 'Admin member level list' })
  @ApiResponse({ status: 200, description: 'Member level list' })
  memberLevels() {
    return this.usersService.listMemberLevels();
  }

  @Post('member-levels')
  @ApiOperation({ summary: 'Create member level' })
  @ApiResponse({ status: 201, description: 'Created member level' })
  createMemberLevel(@Body() body: unknown) {
    return this.usersService.createMemberLevel(body as CreateMemberLevelPayload);
  }

  @Patch('member-levels/:levelId')
  @ApiOperation({ summary: 'Update member level' })
  @ApiResponse({ status: 200, description: 'Updated member level' })
  updateMemberLevel(@Param('levelId') levelId: string, @Body() body: unknown) {
    return this.usersService.updateMemberLevel(levelId, body as UpdateMemberLevelPayload);
  }

  @Delete('member-levels/:levelId')
  @ApiOperation({ summary: 'Delete member level' })
  @ApiResponse({ status: 200, description: 'Deleted member level' })
  deleteMemberLevel(@Param('levelId') levelId: string) {
    return this.usersService.deleteMemberLevel(levelId);
  }

  @Get(':userId')
  @ApiOperation({ summary: 'Admin user detail' })
  detail(@Param('userId') userId: string) {
    return this.usersService.detail(userId);
  }
}
