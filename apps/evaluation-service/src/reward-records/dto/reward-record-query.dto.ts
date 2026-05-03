import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsOptional, IsString } from 'class-validator';

export class RewardRecordQueryDto {
  @ApiPropertyOptional({ description: '原始订单号关键字' })
  @IsOptional()
  @IsString()
  sourceOrderNo?: string;

  @ApiPropertyOptional({ description: '打赏用户关键字' })
  @IsOptional()
  @IsString()
  userKeyword?: string;

  @ApiPropertyOptional({ description: '被打赏达人关键字' })
  @IsOptional()
  @IsString()
  escortKeyword?: string;

  @ApiPropertyOptional({ description: '打赏开始时间' })
  @IsOptional()
  @IsString()
  rewardedFrom?: string;

  @ApiPropertyOptional({ description: '打赏结束时间' })
  @IsOptional()
  @IsString()
  rewardedTo?: string;
}
