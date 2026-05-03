import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsIn, IsOptional, IsString } from 'class-validator';

import type { ServiceReviewAuditStatus } from '../service-review.entity';

export class AuditServiceReviewRequestDto {
  @ApiProperty({ enum: ['approved', 'rejected'] })
  @IsIn(['approved', 'rejected'])
  auditStatus!: Exclude<ServiceReviewAuditStatus, 'pending'>;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  rejectReason?: string;
}
