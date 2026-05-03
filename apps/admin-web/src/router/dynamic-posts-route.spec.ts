import { describe, expect, it } from 'vitest';

import { router } from './index';

describe('dynamic posts route', () => {
  it('registers dynamic post list under dynamics management', () => {
    const route = router.getRoutes().find((item) => item.path === '/dynamics/posts');

    expect(route?.name).toBe('dynamic-posts');
    expect(route?.meta.title).toBe('动态列表');
  });
});
