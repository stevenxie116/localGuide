import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsIn, IsOptional, IsString } from 'class-validator';

export class UpdateWithdrawalAccountRequestDto {
  @ApiPropertyOptional({ enum: ['user', 'escort', 'merchant', 'distributor'] })
  @IsOptional()
  @IsIn(['user', 'escort', 'merchant', 'distributor'])
  role?: 'user' | 'escort' | 'merchant' | 'distributor';

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  ownerId?: string;

  @ApiPropertyOptional({ enum: ['wechat', 'alipay', 'bank_card'] })
  @IsOptional()
  @IsIn(['wechat', 'alipay', 'bank_card'])
  accountType?: 'wechat' | 'alipay' | 'bank_card';

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  accountNo?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  accountName?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  bankName?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  bankBranch?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  qrCodeUrl?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  phone?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  idCardNo?: string;
}
