import { describe, expect, it } from 'vitest';

import { router } from './index';

describe('escort ledger route', () => {
  it('registers escort ledger under finance management', () => {
    const route = router.getRoutes().find((item) => item.path === '/finance/escort-ledger');

    expect(route?.name).toBe('escort-ledger');
    expect(route?.meta.title).toBe('达人收支明细');
  });
});
