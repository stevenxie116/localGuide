import { describe, expect, it } from 'vitest';

import { router } from './index';

describe('activity order route', () => {
  it('registers the activity order page under order management', () => {
    const route = router.getRoutes().find((item) => item.path === '/orders/activity');

    expect(route?.name).toBe('activity-orders');
    expect(route?.meta.title).toBe('活动订单');
  });
});
