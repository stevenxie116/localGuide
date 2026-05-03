import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsIn, IsOptional, IsString } from 'class-validator';

import type { TaskListingTaskType } from '../task-listing.entity';

export class TaskListingQueryDto {
  @ApiPropertyOptional({ description: '标题关键字' })
  @IsOptional()
  @IsString()
  title?: string;

  @ApiPropertyOptional({ description: '用户昵称或手机号关键字' })
  @IsOptional()
  @IsString()
  userKeyword?: string;

  @ApiPropertyOptional({ description: '发布时间开始' })
  @IsOptional()
  @IsString()
  publishedFrom?: string;

  @ApiPropertyOptional({ description: '发布时间结束' })
  @IsOptional()
  @IsString()
  publishedTo?: string;

  @ApiPropertyOptional({ enum: ['grab', 'bid'] })
  @IsOptional()
  @IsIn(['grab', 'bid'])
  taskType?: TaskListingTaskType;
}
