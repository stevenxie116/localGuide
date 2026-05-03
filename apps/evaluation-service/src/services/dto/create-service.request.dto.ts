import { ApiProperty } from '@nestjs/swagger';
import { IsArray, IsBoolean, IsIn, IsInt, IsNumber, IsString, Min } from 'class-validator';

export class CreateServiceRequestDto {
  @ApiProperty()
  @IsString()
  serviceName!: string;

  @ApiProperty()
  @IsString()
  subtitle!: string;

  @ApiProperty()
  @IsString()
  categoryId!: string;

  @ApiProperty()
  @IsString()
  categoryName!: string;

  @ApiProperty()
  @IsString()
  coverImage!: string;

  @ApiProperty({ type: [String] })
  @IsArray()
  @IsString({ each: true })
  carouselImages!: string[];

  @ApiProperty()
  @IsString()
  videoCoverUrl!: string;

  @ApiProperty()
  @IsString()
  videoUrl!: string;

  @ApiProperty({ type: [String] })
  @IsArray()
  @IsString({ each: true })
  serviceCities!: string[];

  @ApiProperty()
  @IsInt()
  @Min(0)
  serviceDurationMinutes!: number;

  @ApiProperty()
  @IsNumber()
  @Min(0)
  escortMinPrice!: number;

  @ApiProperty()
  @IsNumber()
  @Min(0)
  escortMaxPrice!: number;

  @ApiProperty()
  @IsNumber()
  @Min(0)
  price!: number;

  @ApiProperty()
  @IsNumber()
  @Min(0)
  originalPrice!: number;

  @ApiProperty()
  @IsBoolean()
  visible!: boolean;

  @ApiProperty()
  @IsString()
  serviceIntroduction!: string;

  @ApiProperty()
  @IsString()
  orderNotice!: string;

  @ApiProperty()
  @IsString()
  forbiddenDescription!: string;

  @ApiProperty()
  @IsInt()
  @Min(0)
  minimumServiceMinutes!: number;

  @ApiProperty()
  @IsInt()
  @Min(0)
  virtualOrderCount!: number;

  @ApiProperty()
  @IsInt()
  @Min(0)
  minimumSelectableQuantity!: number;

  @ApiProperty()
  @IsInt()
  @Min(0)
  minimumAddQuantity!: number;

  @ApiProperty()
  @IsBoolean()
  forceUpdatePrice!: boolean;

  @ApiProperty()
  @IsNumber()
  @Min(0)
  forcedPrice!: number;

  @ApiProperty()
  @IsBoolean()
  memberOnly!: boolean;

  @ApiProperty({ enum: ['distance', 'free'] })
  @IsIn(['distance', 'free'])
  carFeeMode!: 'distance' | 'free';

  @ApiProperty({ enum: ['hour', 'minute'] })
  @IsIn(['hour', 'minute'])
  timeDisplayFormat!: 'hour' | 'minute';

  @ApiProperty()
  @IsInt()
  @Min(0)
  sort!: number;
}
