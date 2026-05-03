import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsIn, IsOptional, IsString } from 'class-validator';

import type { WithdrawalAccountType } from '../withdrawal-account.entity';

export class WithdrawalAccountQueryDto {
  @ApiPropertyOptional({ enum: ['wechat', 'alipay', 'bank_card'] })
  @IsOptional()
  @IsIn(['wechat', 'alipay', 'bank_card'])
  accountType?: WithdrawalAccountType;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  accountNo?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  phone?: string;
}
