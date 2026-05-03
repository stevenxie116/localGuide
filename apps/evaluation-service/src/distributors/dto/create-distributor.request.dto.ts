import { ApiProperty } from '@nestjs/swagger';
import { IsBoolean, IsIn, IsNumber, IsOptional, IsString, Max, Min } from 'class-validator';

export class CreateDistributorRequestDto {
  @ApiProperty()
  @IsString()
  displayName!: string;

  @ApiProperty()
  @IsString()
  realName!: string;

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
  @IsOptional()
  birthDate!: string;

  @ApiProperty()
  @IsString()
  @IsOptional()
  idCardNo!: string;

  @ApiProperty()
  @IsString()
  boundCity!: string;

  @ApiProperty()
  @IsBoolean()
  disabled!: boolean;

  @ApiProperty({ enum: ['pending', 'approved', 'rejected'] })
  @IsIn(['pending', 'approved', 'rejected'])
  auditStatus!: 'pending' | 'approved' | 'rejected';

  @ApiProperty()
  @IsString()
  @IsOptional()
  boundAgencyId!: string;

  @ApiProperty()
  @IsString()
  @IsOptional()
  parentDistributorId!: string;

  @ApiProperty()
  @IsNumber()
  @Min(0)
  @Max(100)
  directUserRewardRate!: number;

  @ApiProperty()
  @IsNumber()
  @Min(0)
  @Max(100)
  directEscortRewardRate!: number;

  @ApiProperty()
  @IsNumber()
  @Min(0)
  @Max(100)
  indirectUserRewardRate!: number;

  @ApiProperty()
  @IsNumber()
  @Min(0)
  @Max(100)
  indirectEscortRewardRate!: number;

  @ApiProperty()
  @IsNumber()
  @Min(0)
  @Max(100)
  directGroupRewardRate!: number;

  @ApiProperty()
  @IsNumber()
  @Min(0)
  @Max(100)
  indirectGroupRewardRate!: number;
}
