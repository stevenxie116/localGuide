import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsIn, IsOptional } from 'class-validator';

import type {
  DynamicPostAuditStatus,
  DynamicPostDataType,
  DynamicPostType,
} from '../dynamic-post.entity';

export class DynamicPostQueryDto {
  @ApiPropertyOptional({ enum: ['video', 'image_text'] })
  @IsOptional()
  @IsIn(['video', 'image_text'])
  dynamicType?: DynamicPostType;

  @ApiPropertyOptional({ enum: ['live', 'daily'] })
  @IsOptional()
  @IsIn(['live', 'daily'])
  dataType?: DynamicPostDataType;

  @ApiPropertyOptional({ enum: ['pending', 'approved', 'rejected'] })
  @IsOptional()
  @IsIn(['pending', 'approved', 'rejected'])
  auditStatus?: DynamicPostAuditStatus;
}
