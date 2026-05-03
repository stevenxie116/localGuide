import { AuthUser, JwtAuthGuard, Roles, RolesGuard } from '@helpplay/auth';
import { Controller, Get, Query, Req, UnauthorizedException, UseGuards } from '@nestjs/common';
import { ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';

import { AdminItineraryRecordsService } from './admin-itinerary-records.service';

type AdminRequest = {
  user?: AuthUser;
};

function requireAdminUser(req: AdminRequest): AuthUser {
  if (!req.user) {
    throw new UnauthorizedException('Admin user missing after JwtAuthGuard');
  }
  return req.user;
}

@ApiTags('admin-itinerary-records')
@Controller('admin/orders/itinerary-records')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('admin', 'operator')
export class AdminItineraryRecordsController {
  constructor(private readonly itineraryRecords: AdminItineraryRecordsService) {}

  @Get()
  @ApiOperation({ summary: 'Admin itinerary record list' })
  @ApiResponse({ status: 200, description: 'Itinerary record list' })
  list(
    @Req() req: AdminRequest,
    @Query('orderNo') orderNo?: string,
    @Query('escortKeyword') escortKeyword?: string,
  ) {
    return this.itineraryRecords.list({ escortKeyword, orderNo }, requireAdminUser(req));
  }
}
