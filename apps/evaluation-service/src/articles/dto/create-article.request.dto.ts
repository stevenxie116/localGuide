import { ApiProperty } from '@nestjs/swagger';
import { IsBoolean, IsInt, IsString, Max, MaxLength, Min } from 'class-validator';

export class CreateArticleRequestDto {
  @ApiProperty()
  @IsString()
  @MaxLength(64)
  title!: string;

  @ApiProperty()
  @IsString()
  categoryName!: string;

  @ApiProperty()
  @IsString()
  @MaxLength(200)
  introduction!: string;

  @ApiProperty()
  @IsString()
  @MaxLength(200)
  summary!: string;

  @ApiProperty()
  @IsString()
  coverUrl!: string;

  @ApiProperty()
  @IsString()
  author!: string;

  @ApiProperty()
  @IsInt()
  sort!: number;

  @ApiProperty()
  @IsInt()
  @Min(0)
  @Max(999999999)
  initialViewCount!: number;

  @ApiProperty()
  @IsBoolean()
  visible!: boolean;

  @ApiProperty()
  @IsString()
  content!: string;
}
