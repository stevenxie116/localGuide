import { describe, expect, it } from 'vitest';

import { router } from './index';

describe('ad categories route', () => {
  it('registers ad categories under advertising management', () => {
    const route = router.getRoutes().find((item) => item.path === '/ads/categories');

    expect(route?.name).toBe('ad-categories');
    expect(route?.meta.title).toBe('广告分类');
  });
});
