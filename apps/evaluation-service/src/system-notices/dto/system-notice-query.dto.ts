import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsOptional, IsString } from 'class-validator';

export class SystemNoticeQueryDto {
  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  title?: string;
}
