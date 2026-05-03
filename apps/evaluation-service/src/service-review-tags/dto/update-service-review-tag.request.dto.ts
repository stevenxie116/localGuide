import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsBoolean, IsIn, IsInt, IsOptional, IsString, Min } from 'class-validator';

import type { ServiceReviewType } from '../../service-reviews/service-review.entity';

export class UpdateServiceReviewTagRequestDto {
  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  tagName?: string;

  @ApiPropertyOptional({ minimum: 0 })
  @IsOptional()
  @IsInt()
  @Min(0)
  sort?: number;

  @ApiPropertyOptional()
  @IsOptional()
  @IsBoolean()
  enabled?: boolean;

  @ApiPropertyOptional({ enum: ['user_to_escort', 'escort_to_user'] })
  @IsOptional()
  @IsIn(['user_to_escort', 'escort_to_user'])
  reviewType?: ServiceReviewType;
}
