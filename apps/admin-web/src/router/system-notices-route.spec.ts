import { describe, expect, it } from 'vitest';

import { router } from './index';

describe('system notices route', () => {
  it('registers system notices under advertising management', () => {
    const route = router.getRoutes().find((item) => item.path === '/ads/system-notices');

    expect(route?.name).toBe('system-notices');
    expect(route?.meta.title).toBe('系统公告');
  });
});
