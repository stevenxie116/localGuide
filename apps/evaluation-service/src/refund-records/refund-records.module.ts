import { AuthModule } from '@helpplay/auth';
import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';

import { RefundRecord, RefundRecordSchema } from './refund-record.entity';
import { RefundRecordsController } from './refund-records.controller';
import { RefundRecordsRepository } from './refund-records.repository';
import { RefundRecordsService } from './refund-records.service';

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
    MongooseModule.forFeature([{ name: RefundRecord.name, schema: RefundRecordSchema }]),
    AuthModule.forDownstream({
      internalToken: requireEnv('INTERNAL_TOKEN', ['change-me-internal-32-bytes-random']),
    }),
  ],
  controllers: [RefundRecordsController],
  providers: [RefundRecordsRepository, RefundRecordsService],
})
export class RefundRecordsModule {}
