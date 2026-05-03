import { ApiProperty } from '@nestjs/swagger';
import { IsBoolean, IsIn, IsOptional, IsString } from 'class-validator';

export class CreateAdBannerRequestDto {
  @ApiProperty()
  @IsString()
  title!: string;

  @ApiProperty()
  @IsString()
  imageUrl!: string;

  @ApiProperty()
  @IsBoolean()
  visible!: boolean;

  @ApiProperty({ enum: ['internal_page', 'external_mini_program', 'internal_tab'] })
  @IsIn(['internal_page', 'external_mini_program', 'internal_tab'])
  adType!: 'internal_page' | 'external_mini_program' | 'internal_tab';

  @ApiProperty()
  @IsString()
  categoryId!: string;

  @ApiProperty()
  @IsString()
  categoryName!: string;

  @ApiProperty()
  @IsString()
  boundTopicName!: string;

  @ApiProperty()
  @IsString()
  @IsOptional()
  jumpUrl!: string;
}
