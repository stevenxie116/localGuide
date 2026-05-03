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

describe('service reviews api', () => {
  beforeEach(() => {
    get.mockReset();
    post.mockReset();
    patch.mockReset();
    remove.mockReset();
  });

  it('fetches service review overview from the order admin endpoint', async () => {
    get.mockResolvedValue({
      data: {
        data: {
          statusTabs: [{ status: '', label: '全部', count: 1 }],
          reviews: [{ reviewId: 'sr_1001' }],
        },
      },
    });

    const { fetchServiceReviewOverview } = await import('./service-reviews');
    const result = await fetchServiceReviewOverview({ auditStatus: 'pending' });

    expect(get).toHaveBeenCalledWith('/admin/orders/service-reviews', {
      params: { auditStatus: 'pending' },
    });
    expect(result.reviews[0]?.reviewId).toBe('sr_1001');
  });

  it('creates virtual service reviews', async () => {
    post.mockResolvedValue({ data: { data: { reviewId: 'sr_virtual' } } });

    const { createVirtualServiceReview } = await import('./service-reviews');
    const result = await createVirtualServiceReview({
      content: '服务专业',
      escortName: '晨晨',
      orderNo: '202604280001',
      reviewType: 'user_to_escort',
      score: 5,
      serviceName: 'KTV酒吧',
      tags: ['很温柔'],
      userName: 'doctor',
    });

    expect(post).toHaveBeenCalledWith('/admin/orders/service-reviews/virtual', {
      content: '服务专业',
      escortName: '晨晨',
      orderNo: '202604280001',
      reviewType: 'user_to_escort',
      score: 5,
      serviceName: 'KTV酒吧',
      tags: ['很温柔'],
      userName: 'doctor',
    });
    expect(result.reviewId).toBe('sr_virtual');
  });

  it('approves and deletes service reviews', async () => {
    patch.mockResolvedValue({ data: { data: { reviewId: 'sr_1001', auditStatus: 'approved' } } });
    remove.mockResolvedValue({ data: { data: { deleted: true } } });

    const { auditServiceReview, deleteServiceReview } = await import('./service-reviews');
    const auditResult = await auditServiceReview('sr_1001', { auditStatus: 'approved' });
    const deleteResult = await deleteServiceReview('sr_1001');

    expect(patch).toHaveBeenCalledWith('/admin/orders/service-reviews/sr_1001/audit', {
      auditStatus: 'approved',
    });
    expect(remove).toHaveBeenCalledWith('/admin/orders/service-reviews/sr_1001');
    expect(auditResult.auditStatus).toBe('approved');
    expect(deleteResult.deleted).toBe(true);
  });
});
