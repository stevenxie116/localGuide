import { describe, expect, it } from 'vitest';

import { router } from './index';

describe('ad banners route', () => {
  it('registers ad banners under advertising management', () => {
    const route = router.getRoutes().find((item) => item.path === '/ads/list');

    expect(route?.name).toBe('ad-banners');
    expect(route?.meta.title).toBe('广告列表');
  });
});
