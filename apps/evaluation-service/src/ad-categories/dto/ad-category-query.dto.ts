import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsOptional, IsString } from 'class-validator';

export class AdCategoryQueryDto {
  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  categoryName?: string;
}
