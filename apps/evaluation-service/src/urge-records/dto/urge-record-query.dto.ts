import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsOptional, IsString } from 'class-validator';

export class UrgeRecordQueryDto {
  @ApiPropertyOptional({ description: '订单编号关键字' })
  @IsOptional()
  @IsString()
  orderNo?: string;
}
