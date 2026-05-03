import { describe, expect, it } from 'vitest';

import { router } from './index';

describe('platform ledger route', () => {
  it('registers platform ledger under finance management', () => {
    const route = router.getRoutes().find((item) => item.path === '/finance/platform-ledger');

    expect(route?.name).toBe('platform-ledger');
    expect(route?.meta.title).toBe('平台收支');
  });
});
