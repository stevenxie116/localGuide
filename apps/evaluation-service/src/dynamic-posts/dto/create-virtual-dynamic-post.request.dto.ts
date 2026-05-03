import { ApiProperty } from '@nestjs/swagger';
import { IsIn, IsNotEmpty, IsNumber, IsOptional, IsString, Min } from 'class-validator';

import type { DynamicPostDataType, DynamicPostType } from '../dynamic-post.entity';

export class CreateVirtualDynamicPostRequestDto {
  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  authorName!: string;

  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  content!: string;

  @ApiProperty({ enum: ['video', 'image_text'] })
  @IsIn(['video', 'image_text'])
  dynamicType!: DynamicPostType;

  @ApiProperty({ enum: ['live', 'daily'] })
  @IsIn(['live', 'daily'])
  dataType!: DynamicPostDataType;

  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  mediaUrl!: string;

  @ApiProperty()
  @IsString()
  @IsOptional()
  coverUrl?: string;

  @ApiProperty()
  @IsNumber()
  longitude!: number;

  @ApiProperty()
  @IsNumber()
  latitude!: number;

  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  address!: string;

  @ApiProperty()
  @IsNumber()
  @Min(0)
  viewCount!: number;
}
