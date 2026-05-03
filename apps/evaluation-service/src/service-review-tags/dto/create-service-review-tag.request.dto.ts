import { ApiProperty } from '@nestjs/swagger';
import { IsBoolean, IsIn, IsInt, IsNotEmpty, IsString, Min } from 'class-validator';

import type { ServiceReviewType } from '../../service-reviews/service-review.entity';

export class CreateServiceReviewTagRequestDto {
  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  tagName!: string;

  @ApiProperty({ minimum: 0 })
  @IsInt()
  @Min(0)
  sort!: number;

  @ApiProperty()
  @IsBoolean()
  enabled!: boolean;

  @ApiProperty({ enum: ['user_to_escort', 'escort_to_user'] })
  @IsIn(['user_to_escort', 'escort_to_user'])
  reviewType!: ServiceReviewType;
}
