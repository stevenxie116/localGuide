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

describe('user tags api', () => {
  beforeEach(() => {
    get.mockReset();
    post.mockReset();
    patch.mockReset();
    remove.mockReset();
  });

  it('fetches user tags from the users admin endpoint', async () => {
    get.mockResolvedValue({
      data: {
        data: {
          tags: [{ tagId: 'ut_1', tagName: '高消费' }],
        },
      },
    });

    const { fetchUserTags } = await import('./user-tags');
    const result = await fetchUserTags({ tagName: '高' });

    expect(get).toHaveBeenCalledWith('/admin/users/user-tags', {
      params: { tagName: '高' },
    });
    expect(result.tags[0]?.tagName).toBe('高消费');
  });

  it('creates and updates user tags', async () => {
    post.mockResolvedValue({ data: { data: { tagId: 'ut_2', tagName: '不良用户' } } });
    patch.mockResolvedValue({ data: { data: { tagId: 'ut_2', tagScore: 6 } } });

    const { createUserTag, updateUserTag } = await import('./user-tags');

    const created = await createUserTag({
      description: '需重点关注',
      tagName: '不良用户',
      tagScore: 5,
    });
    const updated = await updateUserTag('ut_2', { tagScore: 6 });

    expect(post).toHaveBeenCalledWith('/admin/users/user-tags', {
      description: '需重点关注',
      tagName: '不良用户',
      tagScore: 5,
    });
    expect(patch).toHaveBeenCalledWith('/admin/users/user-tags/ut_2', {
      tagScore: 6,
    });
    expect(created.tagId).toBe('ut_2');
    expect(updated.tagScore).toBe(6);
  });

  it('deletes user tags', async () => {
    remove.mockResolvedValue({ data: { data: { deleted: true } } });

    const { deleteUserTag } = await import('./user-tags');
    const result = await deleteUserTag('ut_1');

    expect(remove).toHaveBeenCalledWith('/admin/users/user-tags/ut_1');
    expect(result.deleted).toBe(true);
  });
});
