import { beforeEach, describe, expect, it, vi } from 'vitest';

const get = vi.fn();
const remove = vi.fn();

vi.mock('./http', () => ({
  http: {
    delete: remove,
    get,
  },
}));

describe('browsing records api', () => {
  beforeEach(() => {
    get.mockReset();
    remove.mockReset();
  });

  it('fetches browsing records from the dynamics admin endpoint', async () => {
    get.mockResolvedValue({
      data: {
        data: [{ browseRecordId: 'br_1001' }],
      },
    });

    const { fetchBrowsingRecords } = await import('./browsing-records');
    const result = await fetchBrowsingRecords({ userKeyword: 'luminous' });

    expect(get).toHaveBeenCalledWith('/admin/dynamics/browsing-records', {
      params: { userKeyword: 'luminous' },
    });
    expect(result[0]?.browseRecordId).toBe('br_1001');
  });

  it('deletes browsing records by id', async () => {
    remove.mockResolvedValue({ data: { data: { deleted: true } } });

    const { deleteBrowsingRecord } = await import('./browsing-records');
    const result = await deleteBrowsingRecord('br_1001');

    expect(remove).toHaveBeenCalledWith('/admin/dynamics/browsing-records/br_1001');
    expect(result.deleted).toBe(true);
  });
});
