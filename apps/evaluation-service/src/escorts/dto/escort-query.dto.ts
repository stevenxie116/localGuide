import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsOptional, IsString } from 'class-validator';

export class EscortQueryDto {
  @ApiPropertyOptional({ description: '关键词（ID/昵称/手机号）' })
  @IsOptional()
  @IsString()
  keyword?: string;

  @ApiPropertyOptional({ description: '审核状态' })
  @IsOptional()
  @IsString()
  reviewStatus?: string;

  @ApiPropertyOptional({ description: '接单状态' })
  @IsOptional()
  @IsString()
  receivingStatus?: string;

  @ApiPropertyOptional({ description: '服务品类' })
  @IsOptional()
  @IsString()
  category?: string;

  @ApiPropertyOptional({ description: '账户状态' })
  @IsOptional()
  @IsString()
  accountStatus?: string;

  @ApiPropertyOptional({ description: '达人等级' })
  @IsOptional()
  @IsString()
  level?: string;

  @ApiPropertyOptional({ description: '达人分组' })
  @IsOptional()
  @IsString()
  groupName?: string;

  @ApiPropertyOptional({ description: '服务城市' })
  @IsOptional()
  @IsString()
  city?: string;

  @ApiPropertyOptional({ description: '手机号' })
  @IsOptional()
  @IsString()
  phone?: string;

  @ApiPropertyOptional({ description: '达人姓名' })
  @IsOptional()
  @IsString()
  name?: string;

  @ApiPropertyOptional({ description: '上级代理名称' })
  @IsOptional()
  @IsString()
  agentName?: string;

  @ApiPropertyOptional({ description: '上级分销名称' })
  @IsOptional()
  @IsString()
  distributorName?: string;
}
