import { describe, expect, it } from 'vitest';

import { router } from './index';

describe('service categories route', () => {
  it('registers service categories under service management', () => {
    const route = router.getRoutes().find((item) => item.path === '/services/categories');

    expect(route?.name).toBe('service-categories');
    expect(route?.meta.title).toBe('服务类别');
  });
});
