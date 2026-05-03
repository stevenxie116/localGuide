import { AuthModule } from '@helpplay/auth';
import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';

import { WithdrawalAccount, WithdrawalAccountSchema } from './withdrawal-account.entity';
import { WithdrawalAccountsController } from './withdrawal-accounts.controller';
import { WithdrawalAccountsRepository } from './withdrawal-accounts.repository';
import { WithdrawalAccountsService } from './withdrawal-accounts.service';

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
    MongooseModule.forFeature([{ name: WithdrawalAccount.name, schema: WithdrawalAccountSchema }]),
    AuthModule.forDownstream({
      internalToken: requireEnv('INTERNAL_TOKEN', ['change-me-internal-32-bytes-random']),
    }),
  ],
  controllers: [WithdrawalAccountsController],
  providers: [WithdrawalAccountsRepository, WithdrawalAccountsService],
})
export class WithdrawalAccountsModule {}
