import { beforeEach, describe, expect, it, vi } from 'vitest';

const get = vi.fn();
const patch = vi.fn();
const remove = vi.fn();

vi.mock('./http', () => ({
  http: {
    delete: remove,
    get,
    patch,
  },
}));

describe('withdrawal accounts api', () => {
  beforeEach(() => {
    get.mockReset();
    patch.mockReset();
    remove.mockReset();
  });

  it('fetches withdrawal accounts from the finance admin endpoint', async () => {
    get.mockResolvedValue({
      data: {
        data: [{ withdrawalAccountId: 'wa_1001' }],
      },
    });

    const { fetchWithdrawalAccounts } = await import('./withdrawal-accounts');
    const result = await fetchWithdrawalAccounts({
      accountNo: '1828',
      accountType: 'alipay',
      phone: '1568',
    });

    expect(get).toHaveBeenCalledWith('/admin/finance/withdrawal-accounts', {
      params: {
        accountNo: '1828',
        accountType: 'alipay',
        phone: '1568',
      },
    });
    expect(result[0]?.withdrawalAccountId).toBe('wa_1001');
  });

  it('updates and deletes withdrawal accounts', async () => {
    patch.mockResolvedValue({ data: { data: { withdrawalAccountId: 'wa_1001' } } });
    remove.mockResolvedValue({ data: { data: { deleted: true } } });

    const { deleteWithdrawalAccount, updateWithdrawalAccount } =
      await import('./withdrawal-accounts');
    await updateWithdrawalAccount('wa_1001', { accountName: '妥永军' });
    const result = await deleteWithdrawalAccount('wa_1001');

    expect(patch).toHaveBeenCalledWith('/admin/finance/withdrawal-accounts/wa_1001', {
      accountName: '妥永军',
    });
    expect(remove).toHaveBeenCalledWith('/admin/finance/withdrawal-accounts/wa_1001');
    expect(result.deleted).toBe(true);
  });
});
