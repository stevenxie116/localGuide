import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsOptional, IsString } from 'class-validator';

export class AdBannerQueryDto {
  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  title?: string;
}
