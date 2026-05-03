import { ApiProperty } from '@nestjs/swagger';
import { IsArray, IsString } from 'class-validator';

export class BindServicesRequestDto {
  @ApiProperty({ description: '要绑定的服务 ID 列表', type: [String] })
  @IsArray()
  @IsString({ each: true })
  serviceIds!: string[];
}
