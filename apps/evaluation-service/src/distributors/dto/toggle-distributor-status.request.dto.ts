import { ApiProperty } from '@nestjs/swagger';
import { IsBoolean } from 'class-validator';

export class ToggleDistributorStatusRequestDto {
  @ApiProperty()
  @IsBoolean()
  disabled!: boolean;
}
