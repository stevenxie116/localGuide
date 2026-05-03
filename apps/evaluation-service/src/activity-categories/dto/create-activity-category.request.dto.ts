import { ApiProperty } from '@nestjs/swagger';
import { IsBoolean, IsInt, IsString, Min } from 'class-validator';

export class CreateActivityCategoryRequestDto {
  @ApiProperty()
  @IsString()
  categoryName!: string;

  @ApiProperty()
  @IsString()
  subtitle!: string;

  @ApiProperty()
  @IsInt()
  @Min(0)
  sort!: number;

  @ApiProperty()
  @IsBoolean()
  visible!: boolean;
}
