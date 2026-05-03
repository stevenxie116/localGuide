import { describe, expect, it } from 'vitest';

import { router } from './index';

describe('article categories route', () => {
  it('registers article categories under notification management', () => {
    const route = router
      .getRoutes()
      .find((item) => item.path === '/notifications/article-categories');

    expect(route?.name).toBe('article-categories');
    expect(route?.meta.title).toBe('文章栏目');
  });
});
