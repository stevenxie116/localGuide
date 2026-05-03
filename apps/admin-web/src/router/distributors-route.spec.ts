import { describe, expect, it } from 'vitest';

import { router } from './index';

describe('distributors route', () => {
  it('registers distributor list, detail, and edit routes', () => {
    const listRoute = router.getRoutes().find((item) => item.path === '/distributors');
    const detailRoute = router
      .getRoutes()
      .find((item) => item.path === '/distributors/:distributorId');
    const editRoute = router
      .getRoutes()
      .find((item) => item.path === '/distributors/:distributorId/edit');

    expect(listRoute?.name).toBe('distributors');
    expect(listRoute?.meta.title).toBe('分销列表');
    expect(detailRoute?.name).toBe('distributor-detail');
    expect(editRoute?.name).toBe('distributor-edit');
  });
});
