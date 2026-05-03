import { ApiProperty } from '@nestjs/swagger';
import { IsBoolean } from 'class-validator';

export class ToggleRecommendDynamicPostRequestDto {
  @ApiProperty()
  @IsBoolean()
  recommended!: boolean;
}
