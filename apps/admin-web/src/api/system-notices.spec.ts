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

describe('system notices api', () => {
  beforeEach(() => {
    get.mockReset();
    post.mockReset();
    patch.mockReset();
    remove.mockReset();
  });

  it('fetches system notices from the ads admin endpoint', async () => {
    get.mockResolvedValue({
      data: {
        data: {
          notices: [{ noticeId: 'sn_1001' }],
        },
      },
    });

    const { fetchSystemNotices } = await import('./system-notices');
    const result = await fetchSystemNotices({ title: '通知' });

    expect(get).toHaveBeenCalledWith('/admin/ads/system-notices', {
      params: { title: '通知' },
    });
    expect(result.notices[0]?.noticeId).toBe('sn_1001');
  });

  it('creates, updates, and deletes system notices', async () => {
    post.mockResolvedValue({ data: { data: { noticeId: 'sn_1001' } } });
    patch.mockResolvedValue({ data: { data: { noticeId: 'sn_1001', visible: false } } });
    remove.mockResolvedValue({ data: { data: { deleted: true } } });

    const { createSystemNotice, deleteSystemNotice, updateSystemNotice } =
      await import('./system-notices');

    await createSystemNotice({
      title: '系统通知',
      imageUrl: 'https://example.com/notice.jpg',
      jumpUrl: '/notice/1',
      visible: true,
      startAt: '2026-04-29 08:00:00',
      endAt: '2026-04-30 08:00:00',
    });
    await updateSystemNotice('sn_1001', {
      visible: false,
    });
    const deleted = await deleteSystemNotice('sn_1001');

    expect(post).toHaveBeenCalledWith('/admin/ads/system-notices', {
      title: '系统通知',
      imageUrl: 'https://example.com/notice.jpg',
      jumpUrl: '/notice/1',
      visible: true,
      startAt: '2026-04-29 08:00:00',
      endAt: '2026-04-30 08:00:00',
    });
    expect(patch).toHaveBeenCalledWith('/admin/ads/system-notices/sn_1001', {
      visible: false,
    });
    expect(remove).toHaveBeenCalledWith('/admin/ads/system-notices/sn_1001');
    expect(deleted.deleted).toBe(true);
  });
});
