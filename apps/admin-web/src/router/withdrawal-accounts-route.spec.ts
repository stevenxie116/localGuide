import { describe, expect, it } from 'vitest';

import { router } from './index';

describe('withdrawal accounts route', () => {
  it('registers withdrawal accounts under finance management', () => {
    const route = router.getRoutes().find((item) => item.path === '/finance/withdrawal-accounts');

    expect(route?.name).toBe('withdrawal-accounts');
    expect(route?.meta.title).toBe('提现账户管理');
  });
});
