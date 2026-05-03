import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsArray, IsIn, IsInt, IsNotEmpty, IsOptional, IsString, Max, Min } from 'class-validator';

import type { ServiceReviewType } from '../service-review.entity';

export class CreateVirtualServiceReviewRequestDto {
  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  orderNo!: string;

  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  serviceName!: string;

  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  escortName!: string;

  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  userName!: string;

  @ApiProperty({ enum: ['user_to_escort', 'escort_to_user'] })
  @IsIn(['user_to_escort', 'escort_to_user'])
  reviewType!: ServiceReviewType;

  @ApiProperty({ minimum: 1, maximum: 5 })
  @IsInt()
  @Min(1)
  @Max(5)
  score!: number;

  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  content!: string;

  @ApiPropertyOptional({ type: [String] })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  tags?: string[];
}
