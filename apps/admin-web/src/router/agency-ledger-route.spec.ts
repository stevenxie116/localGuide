import { describe, expect, it } from 'vitest';

import { router } from './index';

describe('agency ledger route', () => {
  it('registers agency ledger under finance management', () => {
    const route = router.getRoutes().find((item) => item.path === '/finance/agency-ledger');

    expect(route?.name).toBe('agency-ledger');
    expect(route?.meta.title).toBe('代理商明细');
  });
});
