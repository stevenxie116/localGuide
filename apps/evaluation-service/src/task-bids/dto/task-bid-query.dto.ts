import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsIn, IsOptional, IsString } from 'class-validator';

import type { TaskBidAuditStatus } from '../task-bid.entity';

export class TaskBidQueryDto {
  @ApiPropertyOptional({ enum: ['pending', 'approved', 'rejected'] })
  @IsOptional()
  @IsIn(['pending', 'approved', 'rejected'])
  auditStatus?: TaskBidAuditStatus;

  @ApiPropertyOptional({ description: '竞选开始时间' })
  @IsOptional()
  @IsString()
  bidFrom?: string;

  @ApiPropertyOptional({ description: '竞选结束时间' })
  @IsOptional()
  @IsString()
  bidTo?: string;

  @ApiPropertyOptional({ description: '任务ID' })
  @IsOptional()
  @IsString()
  taskId?: string;
}
