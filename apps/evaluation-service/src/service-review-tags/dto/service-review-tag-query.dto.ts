import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsOptional, IsString } from 'class-validator';

export class ServiceReviewTagQueryDto {
  @ApiPropertyOptional({ description: '标签名关键词' })
  @IsOptional()
  @IsString()
  tagName?: string;
}
