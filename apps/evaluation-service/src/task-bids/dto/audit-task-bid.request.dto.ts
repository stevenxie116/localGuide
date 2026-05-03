import { ApiProperty } from '@nestjs/swagger';
import { IsIn, IsOptional, IsString } from 'class-validator';

import type { TaskBidAuditStatus } from '../task-bid.entity';

export class AuditTaskBidRequestDto {
  @ApiProperty({ enum: ['approved', 'rejected'] })
  @IsIn(['approved', 'rejected'])
  auditStatus!: Exclude<TaskBidAuditStatus, 'pending'>;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  rejectReason?: string;
}
