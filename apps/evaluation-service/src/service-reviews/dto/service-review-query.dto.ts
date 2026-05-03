import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsIn, IsOptional, IsString } from 'class-validator';

import type { ServiceReviewAuditStatus, ServiceReviewType } from '../service-review.entity';

export class ServiceReviewQueryDto {
  @ApiPropertyOptional({ description: '用户昵称或手机号关键词' })
  @IsOptional()
  @IsString()
  userKeyword?: string;

  @ApiPropertyOptional({ description: '达人昵称或手机号关键词' })
  @IsOptional()
  @IsString()
  escortKeyword?: string;

  @ApiPropertyOptional({ enum: ['user_to_escort', 'escort_to_user'] })
  @IsOptional()
  @IsIn(['user_to_escort', 'escort_to_user'])
  reviewType?: ServiceReviewType;

  @ApiPropertyOptional({ enum: ['pending', 'approved', 'rejected'] })
  @IsOptional()
  @IsIn(['pending', 'approved', 'rejected'])
  auditStatus?: ServiceReviewAuditStatus;
}
