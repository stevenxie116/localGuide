import { describe, expect, it } from 'vitest';

import { router } from './index';

describe('merchant ledger route', () => {
  it('registers merchant ledger under finance management', () => {
    const route = router.getRoutes().find((item) => item.path === '/finance/merchant-ledger');

    expect(route?.name).toBe('merchant-ledger');
    expect(route?.meta.title).toBe('商家明细');
  });
});
