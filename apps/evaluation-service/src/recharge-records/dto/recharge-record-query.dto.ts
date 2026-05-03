import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsIn, IsOptional, IsString } from 'class-validator';

import type { RechargePaymentMethod, RechargePaymentStatus } from '../recharge-record.entity';

export class RechargeRecordQueryDto {
  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  rechargeNo?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  userKeyword?: string;

  @ApiPropertyOptional({ enum: ['wechat', 'alipay', 'balance'] })
  @IsOptional()
  @IsIn(['wechat', 'alipay', 'balance'])
  paymentMethod?: RechargePaymentMethod;

  @ApiPropertyOptional({ enum: ['unpaid', 'paid', 'closed'] })
  @IsOptional()
  @IsIn(['unpaid', 'paid', 'closed'])
  paymentStatus?: RechargePaymentStatus;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  submittedFrom?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  submittedTo?: string;
}
