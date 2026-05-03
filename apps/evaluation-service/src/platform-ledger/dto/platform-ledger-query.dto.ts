import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsIn, IsOptional, IsString } from 'class-validator';

import type { PlatformLedgerDirection, PlatformLedgerRole } from '../platform-ledger-record.entity';

export class PlatformLedgerQueryDto {
  @ApiPropertyOptional({ enum: ['user', 'escort', 'merchant', 'distributor'] })
  @IsOptional()
  @IsIn(['user', 'escort', 'merchant', 'distributor'])
  role?: PlatformLedgerRole;

  @ApiPropertyOptional({ enum: ['income', 'expense'] })
  @IsOptional()
  @IsIn(['income', 'expense'])
  direction?: PlatformLedgerDirection;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  orderNo?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  recordedFrom?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  recordedTo?: string;
}
