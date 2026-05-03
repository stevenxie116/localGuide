import { describe, expect, it } from 'vitest';

import { router } from './index';

describe('task bids route', () => {
  it('registers task bids under task management', () => {
    const route = router.getRoutes().find((item) => item.path === '/tasks/bids');

    expect(route?.name).toBe('task-bids');
    expect(route?.meta.title).toBe('竞选任务列表');
  });
});
