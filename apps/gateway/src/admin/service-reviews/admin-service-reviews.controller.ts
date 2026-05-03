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

import { AdminServiceReviewsService } from './admin-service-reviews.service';

type AdminRequest = {
  user?: AuthUser;
};

function requireAdminUser(req: AdminRequest): AuthUser {
  if (!req.user) {
    throw new UnauthorizedException('Admin user missing after JwtAuthGuard');
  }
  return req.user;
}

@ApiTags('admin-service-reviews')
@Controller('admin/orders/service-reviews')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('admin', 'operator')
export class AdminServiceReviewsController {
  constructor(private readonly serviceReviews: AdminServiceReviewsService) {}

  @Get()
  @ApiOperation({ summary: 'Admin service review overview' })
  @ApiResponse({ status: 200, description: 'Service review overview' })
  overview(
    @Req() req: AdminRequest,
    @Query('userKeyword') userKeyword?: string,
    @Query('escortKeyword') escortKeyword?: string,
    @Query('reviewType') reviewType?: string,
    @Query('auditStatus') auditStatus?: string,
  ) {
    return this.serviceReviews.overview(
      {
        auditStatus,
        escortKeyword,
        reviewType,
        userKeyword,
      },
      requireAdminUser(req),
    );
  }

  @Post('virtual')
  @ApiOperation({ summary: 'Create virtual service review' })
  @ApiResponse({ status: 201, description: 'Created virtual service review' })
  createVirtual(@Req() req: AdminRequest, @Body() body: unknown) {
    return this.serviceReviews.createVirtual(body, requireAdminUser(req));
  }

  @Patch(':reviewId/audit')
  @ApiOperation({ summary: 'Audit service review' })
  @ApiResponse({ status: 200, description: 'Updated service review audit status' })
  audit(@Req() req: AdminRequest, @Param('reviewId') reviewId: string, @Body() body: unknown) {
    return this.serviceReviews.audit(reviewId, body, requireAdminUser(req));
  }

  @Delete(':reviewId')
  @ApiOperation({ summary: 'Delete service review' })
  @ApiResponse({ status: 200, description: 'Deleted service review' })
  delete(@Req() req: AdminRequest, @Param('reviewId') reviewId: string) {
    return this.serviceReviews.delete(reviewId, requireAdminUser(req));
  }
}
