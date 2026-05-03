import { beforeEach, describe, expect, it, vi } from 'vitest';

const get = vi.fn();
const post = vi.fn();
const patch = vi.fn();
const remove = vi.fn();

vi.mock('./http', () => ({
  http: {
    delete: remove,
    get,
    patch,
    post,
  },
}));

describe('users api', () => {
  beforeEach(() => {
    get.mockReset();
    post.mockReset();
    patch.mockReset();
    remove.mockReset();
  });

  it('fetches recharge packages from the users admin endpoint', async () => {
    get.mockResolvedValue({
      data: {
        data: [{ packageId: 'rp_1001' }],
      },
    });

    const { fetchRechargePackages } = await import('./users');
    const result = await fetchRechargePackages();

    expect(get).toHaveBeenCalledWith('/admin/users/recharge-packages');
    expect(result[0]?.packageId).toBe('rp_1001');
  });

  it('creates, updates, and deletes recharge packages', async () => {
    post.mockResolvedValue({ data: { data: { packageId: 'rp_1005' } } });
    patch.mockResolvedValue({ data: { data: { packageId: 'rp_1005', sort: 8 } } });
    remove.mockResolvedValue({ data: { data: { deleted: true } } });

    const { createRechargePackage, deleteRechargePackage, updateRechargePackage } =
      await import('./users');

    await createRechargePackage({
      packageName: '充值1000送100',
      amount: 1000,
      giftAmount: 100,
      sort: 8,
      status: 'enabled',
    });
    await updateRechargePackage('rp_1005', {
      sort: 8,
      status: 'disabled',
    });
    const deleted = await deleteRechargePackage('rp_1005');

    expect(post).toHaveBeenCalledWith('/admin/users/recharge-packages', {
      packageName: '充值1000送100',
      amount: 1000,
      giftAmount: 100,
      sort: 8,
      status: 'enabled',
    });
    expect(patch).toHaveBeenCalledWith('/admin/users/recharge-packages/rp_1005', {
      sort: 8,
      status: 'disabled',
    });
    expect(remove).toHaveBeenCalledWith('/admin/users/recharge-packages/rp_1005');
    expect(deleted.deleted).toBe(true);
  });

  it('fetches member levels and supports member-level CRUD', async () => {
    get.mockResolvedValueOnce({
      data: {
        data: [{ levelId: 'ml_1001' }],
      },
    });
    post.mockResolvedValueOnce({
      data: {
        data: { levelId: 'ml_1006' },
      },
    });
    patch.mockResolvedValueOnce({ data: { data: { levelId: 'ml_1006', levelName: '黑金会员' } } });
    remove.mockResolvedValueOnce({ data: { data: { deleted: true } } });

    const { createMemberLevel, deleteMemberLevel, fetchMemberLevels, updateMemberLevel } =
      await import('./users');

    const list = await fetchMemberLevels();
    await createMemberLevel({
      levelName: '白银会员',
      level: 6,
      minimumRechargeAmount: 1000,
      minimumConsumptionAmount: 0,
      purchasePrice: 299,
      originalPrice: 399,
      validDays: 365,
      discountRatio: 88,
    });
    await updateMemberLevel('ml_1006', {
      levelName: '黑金会员',
      discountRatio: 80,
    });
    const deleted = await deleteMemberLevel('ml_1006');

    expect(get).toHaveBeenCalledWith('/admin/users/member-levels');
    expect(post).toHaveBeenCalledWith('/admin/users/member-levels', {
      levelName: '白银会员',
      level: 6,
      minimumRechargeAmount: 1000,
      minimumConsumptionAmount: 0,
      purchasePrice: 299,
      originalPrice: 399,
      validDays: 365,
      discountRatio: 88,
    });
    expect(patch).toHaveBeenCalledWith('/admin/users/member-levels/ml_1006', {
      levelName: '黑金会员',
      discountRatio: 80,
    });
    expect(remove).toHaveBeenCalledWith('/admin/users/member-levels/ml_1006');
    expect(list[0]?.levelId).toBe('ml_1001');
    expect(deleted.deleted).toBe(true);
  });
});
