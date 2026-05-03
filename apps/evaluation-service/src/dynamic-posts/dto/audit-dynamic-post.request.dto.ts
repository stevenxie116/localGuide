import { ApiProperty } from '@nestjs/swagger';
import { IsIn, IsOptional, IsString } from 'class-validator';

import type { DynamicPostAuditStatus } from '../dynamic-post.entity';

export class AuditDynamicPostRequestDto {
  @ApiProperty({ enum: ['approved', 'rejected'] })
  @IsIn(['approved', 'rejected'])
  auditStatus!: Exclude<DynamicPostAuditStatus, 'pending'>;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  rejectReason?: string;
}
