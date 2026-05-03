import { describe, expect, it } from 'vitest';

import { router } from './index';

describe('talent management routes', () => {
  it('registers talent management as a top-level module with five submenu routes', () => {
    const listRoute = router.getRoutes().find((item) => item.path === '/talents/list');
    const onboardingRoute = router.getRoutes().find((item) => item.path === '/talents/onboarding');
    const levelsRoute = router.getRoutes().find((item) => item.path === '/talents/levels');
    const groupsRoute = router.getRoutes().find((item) => item.path === '/talents/groups');
    const locationsRoute = router.getRoutes().find((item) => item.path === '/talents/locations');

    expect(listRoute?.name).toBe('talent-list');
    expect(onboardingRoute?.name).toBe('talent-onboarding');
    expect(levelsRoute?.name).toBe('talent-levels');
    expect(groupsRoute?.name).toBe('talent-groups');
    expect(locationsRoute?.name).toBe('talent-locations');
  });
});
