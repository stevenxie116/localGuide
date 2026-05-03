import { ApiProperty } from '@nestjs/swagger';
import { IsBoolean } from 'class-validator';

export class ToggleAgencyStatusRequestDto {
  @ApiProperty()
  @IsBoolean()
  disabled!: boolean;
}
