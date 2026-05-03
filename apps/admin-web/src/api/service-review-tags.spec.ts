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

describe('service review tags api', () => {
  beforeEach(() => {
    get.mockReset();
    post.mockReset();
    patch.mockReset();
    remove.mockReset();
  });

  it('fetches service review tags from the order admin endpoint', async () => {
    get.mockResolvedValue({
      data: {
        data: {
          tags: [{ tagId: '13', tagName: '很温柔' }],
        },
      },
    });

    const { fetchServiceReviewTags } = await import('./service-review-tags');
    const result = await fetchServiceReviewTags({ tagName: '温柔' });

    expect(get).toHaveBeenCalledWith('/admin/orders/service-review-tags', {
      params: { tagName: '温柔' },
    });
    expect(result.tags[0]?.tagName).toBe('很温柔');
  });

  it('creates and updates service review tags', async () => {
    post.mockResolvedValue({ data: { data: { tagId: '14', tagName: '服务专业' } } });
    patch.mockResolvedValue({ data: { data: { tagId: '14', enabled: false } } });

    const { createServiceReviewTag, updateServiceReviewTag } =
      await import('./service-review-tags');

    const created = await createServiceReviewTag({
      enabled: true,
      reviewType: 'user_to_escort',
      sort: 5,
      tagName: '服务专业',
    });
    const updated = await updateServiceReviewTag('14', { enabled: false });

    expect(post).toHaveBeenCalledWith('/admin/orders/service-review-tags', {
      enabled: true,
      reviewType: 'user_to_escort',
      sort: 5,
      tagName: '服务专业',
    });
    expect(patch).toHaveBeenCalledWith('/admin/orders/service-review-tags/14', {
      enabled: false,
    });
    expect(created.tagId).toBe('14');
    expect(updated.enabled).toBe(false);
  });

  it('deletes service review tags', async () => {
    remove.mockResolvedValue({ data: { data: { deleted: true } } });

    const { deleteServiceReviewTag } = await import('./service-review-tags');
    const result = await deleteServiceReviewTag('13');

    expect(remove).toHaveBeenCalledWith('/admin/orders/service-review-tags/13');
    expect(result.deleted).toBe(true);
  });
});
