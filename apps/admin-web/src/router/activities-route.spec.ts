import { describe, expect, it } from 'vitest';

import { router } from './index';

describe('activities route', () => {
  it('registers activity list under activity management', () => {
    const route = router.getRoutes().find((item) => item.path === '/activities/list');

    expect(route?.name).toBe('activities');
    expect(route?.meta.title).toBe('活动列表');
  });
});
