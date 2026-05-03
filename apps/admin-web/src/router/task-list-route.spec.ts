import { describe, expect, it } from 'vitest';

import { router } from './index';

describe('task list route', () => {
  it('registers task list under task management', () => {
    const route = router.getRoutes().find((item) => item.path === '/tasks/list');

    expect(route?.name).toBe('task-list');
    expect(route?.meta.title).toBe('任务列表');
  });
});
