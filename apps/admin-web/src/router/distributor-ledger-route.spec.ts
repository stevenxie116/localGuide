import { describe, expect, it } from 'vitest';

import { router } from './index';

describe('distributor ledger route', () => {
  it('registers distributor ledger under finance management', () => {
    const route = router.getRoutes().find((item) => item.path === '/finance/distributor-ledger');

    expect(route?.name).toBe('distributor-ledger');
    expect(route?.meta.title).toBe('分销商明细');
  });
});
