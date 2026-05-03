import { describe, expect, it } from 'vitest';

import { router } from './index';

describe('urge record route', () => {
  it('registers urge records under order center', () => {
    const route = router.getRoutes().find((item) => item.path === '/orders/urge-records');

    expect(route?.name).toBe('urge-records');
    expect(route?.meta.title).toBe('催单记录');
  });
});
