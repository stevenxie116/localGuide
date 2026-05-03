import { describe, expect, it } from 'vitest';

import { router } from './index';

describe('agencies route', () => {
  it('registers agency list and detail under agency management', () => {
    const listRoute = router.getRoutes().find((item) => item.path === '/agencies');
    const detailRoute = router.getRoutes().find((item) => item.path === '/agencies/:agencyId');

    expect(listRoute?.name).toBe('agencies');
    expect(listRoute?.meta.title).toBe('代理商列表');
    expect(detailRoute?.name).toBe('agency-detail');
  });
});
