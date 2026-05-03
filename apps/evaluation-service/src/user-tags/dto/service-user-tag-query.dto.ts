import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsOptional, IsString } from 'class-validator';

export class UserTagQueryDto {
  @ApiPropertyOptional({ description: '标签名称关键词' })
  @IsOptional()
  @IsString()
  tagName?: string;
}
