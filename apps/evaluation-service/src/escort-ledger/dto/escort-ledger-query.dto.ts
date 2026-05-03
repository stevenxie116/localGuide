import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsIn, IsOptional, IsString } from 'class-validator';

import type { EscortLedgerChangeType, EscortLedgerDirection } from '../escort-ledger-record.entity';

export class EscortLedgerQueryDto {
  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  escortKeyword?: string;

  @ApiPropertyOptional({ enum: ['income', 'expense'] })
  @IsOptional()
  @IsIn(['income', 'expense'])
  direction?: EscortLedgerDirection;

  @ApiPropertyOptional({
    enum: ['commission', 'reward', 'withdrawal', 'penalty', 'adjustment', 'refund'],
  })
  @IsOptional()
  @IsIn(['commission', 'reward', 'withdrawal', 'penalty', 'adjustment', 'refund'])
  changeType?: EscortLedgerChangeType;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  sourceOrderNo?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  recordedFrom?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  recordedTo?: string;
}
