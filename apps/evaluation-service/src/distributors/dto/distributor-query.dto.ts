import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsBooleanString, IsOptional, IsString } from 'class-validator';

export class DistributorQueryDto {
  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  keyword?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  agencyKeyword?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  city?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsBooleanString()
  disabled?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  cooperationFrom?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  cooperationTo?: string;
}
