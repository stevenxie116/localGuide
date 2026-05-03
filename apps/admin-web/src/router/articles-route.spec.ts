import { describe, expect, it } from 'vitest';

import { router } from './index';

describe('articles route', () => {
  it('registers articles under notification management', () => {
    const listRoute = router.getRoutes().find((item) => item.path === '/notifications/articles');
    const createRoute = router
      .getRoutes()
      .find((item) => item.path === '/notifications/articles/create');

    expect(listRoute?.name).toBe('articles');
    expect(listRoute?.meta.title).toBe('文章列表');
    expect(createRoute?.name).toBe('article-create');
  });
});
