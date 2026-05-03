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

describe('agencies api', () => {
  beforeEach(() => {
    get.mockReset();
    post.mockReset();
    patch.mockReset();
    remove.mockReset();
  });

  it('fetches agency list and detail from the admin endpoint', async () => {
    get
      .mockResolvedValueOnce({ data: { data: [{ agencyId: 'ag_1001' }] } })
      .mockResolvedValueOnce({ data: { data: { agencyId: 'ag_1001', name: '张宇' } } });

    const { fetchAgencies, fetchAgencyDetail } = await import('./agencies');
    const list = await fetchAgencies({
      city: '昆明市',
      cooperationFrom: '2024-01-01 00:00:00',
      cooperationTo: '2026-12-31 23:59:59',
      disabled: false,
      name: '张宇',
      phone: '175',
    });
    const detail = await fetchAgencyDetail('ag_1001');

    expect(get).toHaveBeenNthCalledWith(1, '/admin/agencies', {
      params: {
        city: '昆明市',
        cooperationFrom: '2024-01-01 00:00:00',
        cooperationTo: '2026-12-31 23:59:59',
        disabled: false,
        name: '张宇',
        phone: '175',
      },
    });
    expect(get).toHaveBeenNthCalledWith(2, '/admin/agencies/ag_1001');
    expect(list[0]?.agencyId).toBe('ag_1001');
    expect(detail.agencyId).toBe('ag_1001');
  });

  it('creates, updates, toggles status, and deletes agencies', async () => {
    post.mockResolvedValue({ data: { data: { agencyId: 'ag_new' } } });
    patch
      .mockResolvedValueOnce({ data: { data: { agencyId: 'ag_1001', name: '张宇' } } })
      .mockResolvedValueOnce({ data: { data: { agencyId: 'ag_1001', disabled: true } } });
    remove.mockResolvedValue({ data: { data: { deleted: true } } });

    const { createAgency, deleteAgency, toggleAgencyStatus, updateAgency } =
      await import('./agencies');

    await createAgency({
      boundUserId: '3350',
      city: '贵阳市',
      commissionRate: 10,
      gender: 'unknown',
      idCardNo: '530102199001011234',
      name: '张宇',
      password: '',
      phone: '17500003450',
      province: '贵州省',
    });
    await updateAgency('ag_1001', {
      city: '昆明市',
      commissionRate: 12,
      gender: 'male',
      name: '田',
      phone: '17600000176',
      province: '云南省',
    });
    await toggleAgencyStatus('ag_1001', { disabled: true });
    const result = await deleteAgency('ag_1001');

    expect(post).toHaveBeenCalledWith('/admin/agencies', expect.objectContaining({ name: '张宇' }));
    expect(patch).toHaveBeenNthCalledWith(
      1,
      '/admin/agencies/ag_1001',
      expect.objectContaining({ name: '田' }),
    );
    expect(patch).toHaveBeenNthCalledWith(2, '/admin/agencies/ag_1001/status', { disabled: true });
    expect(remove).toHaveBeenCalledWith('/admin/agencies/ag_1001');
    expect(result.deleted).toBe(true);
  });
});
