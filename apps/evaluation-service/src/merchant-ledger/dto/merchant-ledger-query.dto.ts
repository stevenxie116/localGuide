import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsIn, IsOptional, IsString } from 'class-validator';

import type {
  MerchantLedgerDirection,
  MerchantLedgerPaymentMethod,
} from '../merchant-ledger-record.entity';

export class MerchantLedgerQueryDto {
  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  merchantId?: string;

  @ApiPropertyOptional({ enum: ['balance', 'wechat', 'alipay'] })
  @IsOptional()
  @IsIn(['balance', 'wechat', 'alipay'])
  paymentMethod?: MerchantLedgerPaymentMethod;

  @ApiPropertyOptional({ enum: ['income', 'expense'] })
  @IsOptional()
  @IsIn(['income', 'expense'])
  direction?: MerchantLedgerDirection;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  createdFrom?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  createdTo?: string;
}
