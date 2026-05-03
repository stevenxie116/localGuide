import { beforeEach, describe, expect, it, vi } from 'vitest';

const get = vi.fn();

vi.mock('./http', () => ({
  http: {
    get,
  },
}));

describe('task listings api', () => {
  beforeEach(() => {
    get.mockReset();
  });

  it('fetches task listings from the task admin endpoint', async () => {
    get.mockResolvedValue({
      data: {
        data: [{ taskId: 'tsk_1001' }],
      },
    });

    const { fetchTaskListings } = await import('./task-listings');
    const result = await fetchTaskListings({
      publishedFrom: '2026-03-31 00:00:00',
      publishedTo: '2026-03-31 23:59:59',
      taskType: 'grab',
      title: '123',
      userKeyword: 'Ryan',
    });

    expect(get).toHaveBeenCalledWith('/admin/tasks/listings', {
      params: {
        publishedFrom: '2026-03-31 00:00:00',
        publishedTo: '2026-03-31 23:59:59',
        taskType: 'grab',
        title: '123',
        userKeyword: 'Ryan',
      },
    });
    expect(result[0]?.taskId).toBe('tsk_1001');
  });
});
