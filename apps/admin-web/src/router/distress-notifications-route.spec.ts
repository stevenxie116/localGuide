import { describe, expect, it } from 'vitest';

import { router } from './index';

describe('distress notifications route', () => {
  it('registers distress notifications under notification management', () => {
    const route = router.getRoutes().find((item) => item.path === '/notifications/distress-alerts');

    expect(route?.name).toBe('distress-notifications');
    expect(route?.meta.title).toBe('求救通知');
  });
});
