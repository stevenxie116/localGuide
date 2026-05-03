import { AuthModule } from '@helpplay/auth';
import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';

import { PlatformLedgerRecord, PlatformLedgerRecordSchema } from './platform-ledger-record.entity';
import { PlatformLedgerController } from './platform-ledger.controller';
import { PlatformLedgerRepository } from './platform-ledger.repository';
import { PlatformLedgerService } from './platform-ledger.service';

function requireEnv(name: string, forbiddenValues: string[] = []): string {
  const value = process.env[name];
  if (!value || value.trim().length === 0) {
    throw new Error(`[evaluation-service] 环境变量 ${name} 未设置`);
  }
  if (forbiddenValues.includes(value)) {
    throw new Error(`[evaluation-service] 环境变量 ${name} 使用了默认占位值，请修改为实际值`);
  }
  return value;
}

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: PlatformLedgerRecord.name, schema: PlatformLedgerRecordSchema },
    ]),
    AuthModule.forDownstream({
      internalToken: requireEnv('INTERNAL_TOKEN', ['change-me-internal-32-bytes-random']),
    }),
  ],
  controllers: [PlatformLedgerController],
  providers: [PlatformLedgerRepository, PlatformLedgerService],
})
export class PlatformLedgerModule {}
