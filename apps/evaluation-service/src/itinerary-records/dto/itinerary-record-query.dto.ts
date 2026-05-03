import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsOptional, IsString } from 'class-validator';

export class ItineraryRecordQueryDto {
  @ApiPropertyOptional({ description: '订单编号关键字' })
  @IsOptional()
  @IsString()
  orderNo?: string;

  @ApiPropertyOptional({ description: '达人关键字' })
  @IsOptional()
  @IsString()
  escortKeyword?: string;
}
