import { ApiProperty } from '@nestjs/swagger';
import { IsIn, IsNumber, IsOptional, IsString, Max, Min } from 'class-validator';

export class CreateAgencyRequestDto {
  @ApiProperty()
  @IsString()
  name!: string;

  @ApiProperty()
  @IsString()
  phone!: string;

  @ApiProperty()
  @IsString()
  @IsOptional()
  password?: string;

  @ApiProperty()
  @IsString()
  boundUserId!: string;

  @ApiProperty({ enum: ['male', 'female', 'unknown'] })
  @IsIn(['male', 'female', 'unknown'])
  gender!: 'male' | 'female' | 'unknown';

  @ApiProperty()
  @IsString()
  province!: string;

  @ApiProperty()
  @IsString()
  city!: string;

  @ApiProperty()
  @IsString()
  @IsOptional()
  idCardNo?: string;

  @ApiProperty()
  @IsNumber()
  @Min(0)
  @Max(100)
  commissionRate!: number;
}
