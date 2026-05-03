import { AuthUser } from '@helpplay/auth';
import { describe, expect, it, jest } from '@jest/globals';

const request = jest.fn<
  () => Promise<{
    status: number;
    data: {
      data: unknown;
    };
  }>
>();

jest.mock('axios', () => ({
  __esModule: true,
  default: {
    request,
  },
}));

describe('AdminWithdrawalAccountsService', () => {
  it('forwards list, update, and delete operations to evaluation-service', async () => {
    process.env.EVALUATION_SERVICE_URL = 'http://evaluation.local';
    process.env.INTERNAL_TOKEN = 'internal-token';
    request
      .mockResolvedValueOnce({ status: 200, data: { data: [{ withdrawalAccountId: 'wa_1001' }] } })
      .mockResolvedValueOnce({ status: 200, data: { data: { withdrawalAccountId: 'wa_1001' } } })
      .mockResolvedValueOnce({ status: 200, data: { data: { deleted: true } } });

    const { AdminWithdrawalAccountsService } = await import('./admin-withdrawal-accounts.service');
    const service = new AdminWithdrawalAccountsService();
    const user = { role: 'admin', userId: 'admin_1' } as AuthUser;

    await service.list({ accountNo: '1828', accountType: 'alipay', phone: '1568' }, user);
    await service.update('wa_1001', { accountName: '妥永军' }, user);
    await service.delete('wa_1001', user);

    expect(request).toHaveBeenNthCalledWith(
      1,
      expect.objectContaining({
        method: 'GET',
        url: 'http://evaluation.local/admin/finance/withdrawal-accounts',
      }),
    );
    expect(request).toHaveBeenNthCalledWith(
      2,
      expect.objectContaining({
        method: 'PATCH',
        url: 'http://evaluation.local/admin/finance/withdrawal-accounts/wa_1001',
      }),
    );
    expect(request).toHaveBeenNthCalledWith(
      3,
      expect.objectContaining({
        method: 'DELETE',
        url: 'http://evaluation.local/admin/finance/withdrawal-accounts/wa_1001',
      }),
    );
  });
});
