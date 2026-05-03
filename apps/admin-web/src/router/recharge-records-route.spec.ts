import { describe, expect, it } from 'vitest';

import { router } from './index';

describe('recharge records route', () => {
  it('registers recharge records under finance management', () => {
    const route = router.getRoutes().find((item) => item.path === '/finance/recharge-records');

    expect(route?.name).toBe('recharge-records');
    expect(route?.meta.title).toBe('充值记录');
  });
});
