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

describe('dynamic posts api', () => {
  beforeEach(() => {
    get.mockReset();
    post.mockReset();
    patch.mockReset();
    remove.mockReset();
  });

  it('fetches dynamic post overview from the dynamics admin endpoint', async () => {
    get.mockResolvedValue({
      data: {
        data: {
          posts: [{ postId: 'dp_1001' }],
          statusTabs: [{ status: '', label: '全部', count: 1 }],
        },
      },
    });

    const { fetchDynamicPostOverview } = await import('./dynamic-posts');
    const result = await fetchDynamicPostOverview({
      auditStatus: 'pending',
      dataType: 'live',
      dynamicType: 'video',
    });

    expect(get).toHaveBeenCalledWith('/admin/dynamics/posts', {
      params: {
        auditStatus: 'pending',
        dataType: 'live',
        dynamicType: 'video',
      },
    });
    expect(result.posts[0]?.postId).toBe('dp_1001');
  });

  it('creates virtual dynamic posts', async () => {
    post.mockResolvedValue({
      data: {
        data: { postId: 'dp_virtual' },
      },
    });

    const { createVirtualDynamicPost } = await import('./dynamic-posts');
    const result = await createVirtualDynamicPost({
      address: '昆明海边酒店',
      authorName: '刘女士',
      content: '海边的风，远方',
      coverUrl: 'https://example.com/cover.jpg',
      dataType: 'live',
      dynamicType: 'video',
      latitude: 24.88554,
      longitude: 102.82147,
      mediaUrl: 'https://example.com/video.mp4',
      viewCount: 298,
    });

    expect(post).toHaveBeenCalledWith('/admin/dynamics/posts/virtual', {
      address: '昆明海边酒店',
      authorName: '刘女士',
      content: '海边的风，远方',
      coverUrl: 'https://example.com/cover.jpg',
      dataType: 'live',
      dynamicType: 'video',
      latitude: 24.88554,
      longitude: 102.82147,
      mediaUrl: 'https://example.com/video.mp4',
      viewCount: 298,
    });
    expect(result.postId).toBe('dp_virtual');
  });

  it('updates audit status, recommend flag, and deletes dynamic posts', async () => {
    patch
      .mockResolvedValueOnce({ data: { data: { postId: 'dp_1001', auditStatus: 'approved' } } })
      .mockResolvedValueOnce({ data: { data: { postId: 'dp_1001', recommended: true } } });
    remove.mockResolvedValue({ data: { data: { deleted: true } } });

    const { auditDynamicPost, deleteDynamicPost, toggleDynamicPostRecommend } =
      await import('./dynamic-posts');
    const auditResult = await auditDynamicPost('dp_1001', { auditStatus: 'approved' });
    const recommendResult = await toggleDynamicPostRecommend('dp_1001', { recommended: true });
    const deleteResult = await deleteDynamicPost('dp_1001');

    expect(patch).toHaveBeenNthCalledWith(1, '/admin/dynamics/posts/dp_1001/audit', {
      auditStatus: 'approved',
    });
    expect(patch).toHaveBeenNthCalledWith(2, '/admin/dynamics/posts/dp_1001/recommend', {
      recommended: true,
    });
    expect(remove).toHaveBeenCalledWith('/admin/dynamics/posts/dp_1001');
    expect(auditResult.auditStatus).toBe('approved');
    expect(recommendResult.recommended).toBe(true);
    expect(deleteResult.deleted).toBe(true);
  });
});
