import { describe, expect, it } from 'vitest';

import { router } from './index';

describe('refund records route', () => {
  it('registers refund records under finance management', () => {
    const route = router.getRoutes().find((item) => item.path === '/finance/refund-records');

    expect(route?.name).toBe('refund-records');
    expect(route?.meta.title).toBe('退款记录');
  });
});
