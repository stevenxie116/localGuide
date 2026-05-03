import { Injectable, NotFoundException } from '@nestjs/common';

import { UpdateWithdrawalAccountRequestDto } from './dto/update-withdrawal-account.request.dto';
import { WithdrawalAccountQueryDto } from './dto/withdrawal-account-query.dto';
import { WithdrawalAccount } from './withdrawal-account.entity';
import { WithdrawalAccountsRepository } from './withdrawal-accounts.repository';

@Injectable()
export class WithdrawalAccountsService {
  constructor(private readonly repository: WithdrawalAccountsRepository) {}

  async list(query: WithdrawalAccountQueryDto): Promise<WithdrawalAccount[]> {
    return this.repository.findForAdmin({
      accountNo: query.accountNo,
      accountType: query.accountType,
      phone: query.phone,
    });
  }

  async update(
    withdrawalAccountId: string,
    input: UpdateWithdrawalAccountRequestDto,
  ): Promise<WithdrawalAccount> {
    const updated = await this.repository.updateAccount(withdrawalAccountId, {
      accountName: input.accountName,
      accountNo: input.accountNo,
      accountType: input.accountType,
      bankBranch: input.bankBranch,
      bankName: input.bankName,
      idCardNo: input.idCardNo,
      phone: input.phone,
      qrCodeUrl: input.qrCodeUrl,
      role: input.role,
      owner: input.ownerId
        ? {
            ownerId: input.ownerId,
            nickname: input.ownerId,
            avatar: '',
            gender: 'unknown',
          }
        : undefined,
    });
    if (!updated) throw new NotFoundException('Withdrawal account not found');
    return updated;
  }

  async delete(withdrawalAccountId: string): Promise<{ deleted: true }> {
    const deleted = await this.repository.deleteByWithdrawalAccountId(withdrawalAccountId);
    if (!deleted) throw new NotFoundException('Withdrawal account not found');
    return { deleted: true };
  }
}
