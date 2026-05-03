import { describe, expect, it } from 'vitest';

import { router } from './index';

describe('browsing records route', () => {
  it('registers browsing records under dynamics management', () => {
    const route = router.getRoutes().find((item) => item.path === '/dynamics/browsing-records');

    expect(route?.name).toBe('browsing-records');
    expect(route?.meta.title).toBe('浏览记录');
  });
});
