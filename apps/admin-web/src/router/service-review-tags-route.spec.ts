import { describe, expect, it } from 'vitest';

import { router } from './index';

describe('service review tags route', () => {
  it('registers service review tags under order center', () => {
    const route = router.getRoutes().find((item) => item.path === '/orders/service-review-tags');

    expect(route?.name).toBe('service-review-tags');
    expect(route?.meta.title).toBe('服务评价标签');
  });
});
