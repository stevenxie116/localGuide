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

describe('activities api', () => {
  beforeEach(() => {
    get.mockReset();
    post.mockReset();
    patch.mockReset();
    remove.mockReset();
  });

  it('fetches activities from the activity admin endpoint', async () => {
    get.mockResolvedValue({
      data: {
        data: {
          activities: [{ activityId: 'activity_1001' }],
        },
      },
    });

    const { fetchActivities } = await import('./activities');
    const result = await fetchActivities({
      title: '单身交流',
      categoryId: 'act_1001',
      auditStatus: 'pending',
    });

    expect(get).toHaveBeenCalledWith('/admin/activities', {
      params: {
        title: '单身交流',
        categoryId: 'act_1001',
        auditStatus: 'pending',
      },
    });
    expect(result.activities[0]?.activityId).toBe('activity_1001');
  });

  it('creates, updates, and deletes activities', async () => {
    post.mockResolvedValue({ data: { data: { activityId: 'activity_1001' } } });
    patch.mockResolvedValue({
      data: { data: { activityId: 'activity_1001', displayStatus: false } },
    });
    remove.mockResolvedValue({ data: { data: { deleted: true } } });

    const { createActivity, deleteActivity, updateActivity } = await import('./activities');

    await createActivity({
      title: '单身交流局',
      categoryId: 'act_1001',
      categoryName: '休闲娱乐',
      photoUrl: 'https://example.com/activity.jpg',
      status: 'ended',
      location: '深圳市南山区',
      participationType: 'unlimited',
      maleLimit: 0,
      femaleLimit: 0,
      totalLimit: 11,
      registeredTotal: 0,
      registeredFemale: 0,
      registeredMale: 0,
      auditStatus: 'pending',
      displayStatus: true,
      activityDate: '2026-03-25',
      startTime: '2026-03-25 10:00:00',
      endTime: '2026-03-26 09:00:00',
      refundPolicy: '活动开始前6小时',
      userName: '阿明',
      userAvatar: '',
    });
    await updateActivity('activity_1001', { displayStatus: false });
    const deleted = await deleteActivity('activity_1001');

    expect(post).toHaveBeenCalledWith(
      '/admin/activities',
      expect.objectContaining({
        title: '单身交流局',
        categoryId: 'act_1001',
      }),
    );
    expect(patch).toHaveBeenCalledWith('/admin/activities/activity_1001', {
      displayStatus: false,
    });
    expect(remove).toHaveBeenCalledWith('/admin/activities/activity_1001');
    expect(deleted.deleted).toBe(true);
  });
});
