import { describe, expect, it } from 'vitest';

import { router } from './index';

describe('user management routes', () => {
  it('registers user management as a top-level module with six submenu routes', () => {
    const listRoute = router.getRoutes().find((item) => item.path === '/users/list');
    const packagesRoute = router
      .getRoutes()
      .find((item) => item.path === '/users/recharge-packages');
    const levelsRoute = router.getRoutes().find((item) => item.path === '/users/member-levels');
    const tagsRoute = router.getRoutes().find((item) => item.path === '/users/tags');
    const purchasesRoute = router
      .getRoutes()
      .find((item) => item.path === '/users/purchase-records');
    const membershipRoute = router
      .getRoutes()
      .find((item) => item.path === '/users/membership-records');

    expect(listRoute?.name).toBe('user-list');
    expect(packagesRoute?.name).toBe('user-recharge-packages');
    expect(levelsRoute?.name).toBe('user-member-levels');
    expect(tagsRoute?.name).toBe('user-tags');
    expect(purchasesRoute?.name).toBe('user-purchase-records');
    expect(membershipRoute?.name).toBe('user-membership-records');
  });
});
