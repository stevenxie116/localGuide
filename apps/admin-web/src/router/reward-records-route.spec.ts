import { describe, expect, it } from 'vitest';

import { router } from './index';

describe('reward record route', () => {
  it('registers reward records under order center', () => {
    const route = router.getRoutes().find((item) => item.path === '/orders/reward-records');

    expect(route?.name).toBe('reward-records');
    expect(route?.meta.title).toBe('打赏记录');
  });
});
