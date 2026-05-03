import { ApiProperty } from '@nestjs/swagger';
import { IsBoolean, IsString } from 'class-validator';

export class CreateAdCategoryRequestDto {
  @ApiProperty()
  @IsString()
  categoryName!: string;

  @ApiProperty()
  @IsString()
  positionName!: string;

  @ApiProperty()
  @IsBoolean()
  visible!: boolean;
}
