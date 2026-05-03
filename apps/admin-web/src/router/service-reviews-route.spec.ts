import { describe, expect, it } from 'vitest';

import { router } from './index';

describe('service review route', () => {
  it('registers service reviews under order center', () => {
    const route = router.getRoutes().find((item) => item.path === '/orders/service-reviews');

    expect(route?.name).toBe('service-reviews');
    expect(route?.meta.title).toBe('服务评价');
  });
});
