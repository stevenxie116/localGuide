import { ApiProperty } from '@nestjs/swagger';
import { IsBoolean, IsInt, IsString } from 'class-validator';

export class CreateArticleCategoryRequestDto {
  @ApiProperty()
  @IsString()
  categoryName!: string;

  @ApiProperty()
  @IsBoolean()
  visible!: boolean;

  @ApiProperty()
  @IsInt()
  sort!: number;
}
