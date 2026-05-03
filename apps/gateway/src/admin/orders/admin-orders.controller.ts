import { JwtAuthGuard, Roles, RolesGuard } from '@helpplay/auth';
import { Controller, Get, Param, Query, UseGuards } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';

import { AdminOrdersService } from './admin-orders.service';

@ApiTags('admin-orders')
@Controller('admin/orders')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('admin', 'operator')
export class AdminOrdersController {
  constructor(private readonly ordersService: AdminOrdersService) {}

  @Get()
  @ApiOperation({ summary: 'Admin order list' })
  list(
    @Query('keyword') keyword?: string,
    @Query('status') status?: string,
    @Query('serviceType') serviceType?: string,
    @Query('region') region?: string,
    @Query('createdFrom') createdFrom?: string,
    @Query('createdTo') createdTo?: string,
    @Query('paymentNo') paymentNo?: string,
    @Query('paymentStatus') paymentStatus?: string,
    @Query('userKeyword') userKeyword?: string,
    @Query('escortKeyword') escortKeyword?: string,
  ) {
    return this.ordersService.list({
      keyword,
      status,
      serviceType,
      region,
      createdFrom,
      createdTo,
      paymentNo,
      paymentStatus,
      userKeyword,
      escortKeyword,
    });
  }

  @Get('service-overview')
  @ApiOperation({ summary: 'Admin service order overview' })
  serviceOverview() {
    return this.ordersService.serviceOverview();
  }

  @Get('stats')
  @ApiOperation({ summary: 'Admin order statistics' })
  stats() {
    return this.ordersService.stats();
  }

  @Get(':orderId')
  @ApiOperation({ summary: 'Admin order detail' })
  detail(@Param('orderId') orderId: string) {
    return this.ordersService.detail(orderId);
  }
}
