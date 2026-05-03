import { describe, expect, it } from 'vitest';

import { router } from './index';

describe('activity categories route', () => {
  it('registers activity categories under activity management', () => {
    const route = router.getRoutes().find((item) => item.path === '/activities/categories');

    expect(route?.name).toBe('activity-categories');
    expect(route?.meta.title).toBe('活动分类');
  });
});
