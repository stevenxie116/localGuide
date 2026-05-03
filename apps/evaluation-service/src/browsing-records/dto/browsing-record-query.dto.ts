import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsOptional, IsString } from 'class-validator';

export class BrowsingRecordQueryDto {
  @ApiPropertyOptional({ description: '用户昵称或手机号关键字' })
  @IsOptional()
  @IsString()
  userKeyword?: string;
}
