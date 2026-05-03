import { describe, expect, it, jest } from '@jest/globals';

import type { WithdrawalAccount } from './withdrawal-account.entity';
import type { WithdrawalAccountsRepository } from './withdrawal-accounts.repository';
import { WithdrawalAccountsService } from './withdrawal-accounts.service';

const baseAccount: WithdrawalAccount = {
  withdrawalAccountId: 'wa_1001',
  owner: {
    ownerId: '653',
    nickname: '北热.',
    avatar: '',
    gender: 'female',
  },
  role: 'user',
  accountType: 'alipay',
  accountNo: '18288208907',
  accountName: '妥永军',
  bankName: '',
  bankBranch: '',
  qrCodeUrl: '',
  phone: '15687634100',
  idCardNo: '',
  updatedAt: '2026-02-20 13:02:26',
  createdAt: '2026-02-20 13:02:26',
};

function createRepositoryMock(rows: WithdrawalAccount[]) {
  return {
    deleteByWithdrawalAccountId: jest.fn<() => Promise<boolean>>().mockResolvedValue(true),
    findForAdmin: jest.fn<() => Promise<WithdrawalAccount[]>>().mockResolvedValue(rows),
    updateAccount: jest
      .fn<() => Promise<WithdrawalAccount | null>>()
      .mockResolvedValue(rows[0] as WithdrawalAccount),
  } as unknown as jest.Mocked<WithdrawalAccountsRepository>;
}

describe('WithdrawalAccountsService', () => {
  it('returns withdrawal accounts filtered by account type, account no and phone', async () => {
    const repository = createRepositoryMock([baseAccount]);
    const service = new WithdrawalAccountsService(repository);

    const list = await service.list({ accountNo: '1828', accountType: 'alipay', phone: '1568' });

    expect(repository.findForAdmin).toHaveBeenCalledWith({
      accountNo: '1828',
      accountType: 'alipay',
      phone: '1568',
    });
    expect(list[0]?.withdrawalAccountId).toBe('wa_1001');
  });

  it('updates and deletes withdrawal accounts', async () => {
    const repository = createRepositoryMock([baseAccount]);
    const service = new WithdrawalAccountsService(repository);

    await service.update('wa_1001', { accountName: '妥永军' });
    const deleted = await service.delete('wa_1001');

    expect(repository.updateAccount).toHaveBeenCalledWith(
      'wa_1001',
      expect.objectContaining({ accountName: '妥永军' }),
    );
    expect(repository.deleteByWithdrawalAccountId).toHaveBeenCalledWith('wa_1001');
    expect(deleted).toEqual({ deleted: true });
  });
});
