import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsIn, IsOptional, IsString } from 'class-validator';

import type { DistributorLedgerDirection } from '../distributor-ledger-record.entity';

export class DistributorLedgerQueryDto {
  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  distributorId?: string;

  @ApiPropertyOptional({ enum: ['income', 'expense'] })
  @IsOptional()
  @IsIn(['income', 'expense'])
  direction?: DistributorLedgerDirection;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  createdFrom?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  createdTo?: string;
}
