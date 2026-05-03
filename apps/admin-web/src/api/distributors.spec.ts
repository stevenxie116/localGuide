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

describe('distributors api', () => {
  beforeEach(() => {
    get.mockReset();
    post.mockReset();
    patch.mockReset();
    remove.mockReset();
  });

  it('fetches distributor list and detail', async () => {
    get
      .mockResolvedValueOnce({ data: { data: [{ distributorId: 'ds_1001' }] } })
      .mockResolvedValueOnce({
        data: { data: { distributorId: 'ds_1001', displayName: '任佳田' } },
      });

    const { fetchDistributorDetail, fetchDistributors } = await import('./distributors');
    const list = await fetchDistributors({ agencyKeyword: '陈晨', keyword: '任佳田' });
    const detail = await fetchDistributorDetail('ds_1001');

    expect(get).toHaveBeenNthCalledWith(1, '/admin/distributors', {
      params: { agencyKeyword: '陈晨', keyword: '任佳田' },
    });
    expect(get).toHaveBeenNthCalledWith(2, '/admin/distributors/ds_1001');
    expect(list[0]?.distributorId).toBe('ds_1001');
    expect(detail.distributorId).toBe('ds_1001');
  });

  it('creates, updates, toggles status, and deletes distributors', async () => {
    post.mockResolvedValue({ data: { data: { distributorId: 'ds_new' } } });
    patch
      .mockResolvedValueOnce({ data: { data: { distributorId: 'ds_1001' } } })
      .mockResolvedValueOnce({ data: { data: { distributorId: 'ds_1001', disabled: true } } });
    remove.mockResolvedValue({ data: { data: { deleted: true } } });

    const { createDistributor, deleteDistributor, toggleDistributorStatus, updateDistributor } =
      await import('./distributors');

    await createDistributor({
      auditStatus: 'approved',
      birthDate: '',
      boundAgencyId: '',
      boundCity: '昆明市',
      boundUserId: 'u_1001',
      directEscortRewardRate: 0,
      directGroupRewardRate: 0,
      directUserRewardRate: 0,
      disabled: false,
      displayName: '任佳田',
      gender: 'unknown',
      idCardNo: '',
      indirectEscortRewardRate: 0,
      indirectGroupRewardRate: 0,
      indirectUserRewardRate: 0,
      parentDistributorId: '',
      password: '',
      phone: '13200004206',
      realName: '任佳田',
    });
    await updateDistributor('ds_1001', { displayName: '齐铭泽', phone: '19900001671' });
    await toggleDistributorStatus('ds_1001', { disabled: true });
    const deleted = await deleteDistributor('ds_1001');

    expect(post).toHaveBeenCalled();
    expect(patch).toHaveBeenNthCalledWith(
      1,
      '/admin/distributors/ds_1001',
      expect.objectContaining({ displayName: '齐铭泽' }),
    );
    expect(patch).toHaveBeenNthCalledWith(2, '/admin/distributors/ds_1001/status', {
      disabled: true,
    });
    expect(remove).toHaveBeenCalledWith('/admin/distributors/ds_1001');
    expect(deleted.deleted).toBe(true);
  });
});
