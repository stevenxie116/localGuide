import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsBooleanString, IsOptional, IsString } from 'class-validator';

export class AgencyQueryDto {
  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  name?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  phone?: string;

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
