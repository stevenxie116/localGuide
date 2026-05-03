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

import { AuditServiceReviewRequestDto } from './dto/audit-service-review.request.dto';
import { CreateVirtualServiceReviewRequestDto } from './dto/create-virtual-service-review.request.dto';
import { ServiceReviewQueryDto } from './dto/service-review-query.dto';
import { ServiceReviewsService } from './service-reviews.service';

@ApiTags('service-reviews')
@ApiBearerAuth('JWT')
@Controller('admin/service-reviews')
@UseGuards(HeaderUserGuard, RolesGuard)
@Roles('admin', 'operator')
export class ServiceReviewsController {
  constructor(private readonly serviceReviews: ServiceReviewsService) {}

  @Get()
  @ApiOperation({ summary: 'Admin service review overview' })
  @ApiResponse({ status: 200, description: 'Service review overview' })
  overview(@Query() query: ServiceReviewQueryDto) {
    return this.serviceReviews.adminOverview(query);
  }

  @Post('virtual')
  @ApiOperation({ summary: 'Create virtual service review' })
  @ApiResponse({ status: 201, description: 'Created virtual service review' })
  createVirtual(@Body() body: CreateVirtualServiceReviewRequestDto) {
    return this.serviceReviews.createVirtual(body);
  }

  @Patch(':reviewId/audit')
  @ApiOperation({ summary: 'Audit service review' })
  @ApiResponse({ status: 200, description: 'Updated service review audit status' })
  audit(@Param('reviewId') reviewId: string, @Body() body: AuditServiceReviewRequestDto) {
    return this.serviceReviews.audit(reviewId, body);
  }

  @Delete(':reviewId')
  @ApiOperation({ summary: 'Delete service review' })
  @ApiResponse({ status: 200, description: 'Deleted service review' })
  delete(@Param('reviewId') reviewId: string) {
    return this.serviceReviews.delete(reviewId);
  }
}
