import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsIn, IsOptional, IsString } from 'class-validator';

import type { RefundRecordOrderType, RefundRecordStatus } from '../refund-record.entity';

export class RefundRecordQueryDto {
  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  refundNo?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  sourceOrderNo?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  userKeyword?: string;

  @ApiPropertyOptional({ enum: ['service_order', 'activity_order', 'merchant_order'] })
  @IsOptional()
  @IsIn(['service_order', 'activity_order', 'merchant_order'])
  orderType?: RefundRecordOrderType;

  @ApiPropertyOptional({ enum: ['processing', 'success', 'failed'] })
  @IsOptional()
  @IsIn(['processing', 'success', 'failed'])
  refundStatus?: RefundRecordStatus;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  recordedFrom?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  recordedTo?: string;
}
