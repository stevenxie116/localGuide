import { describe, expect, it } from 'vitest';

import { router } from './index';

describe('itinerary record route', () => {
  it('registers itinerary records under order center', () => {
    const route = router.getRoutes().find((item) => item.path === '/orders/itinerary-records');

    expect(route?.name).toBe('itinerary-records');
    expect(route?.meta.title).toBe('行程记录');
  });
});
