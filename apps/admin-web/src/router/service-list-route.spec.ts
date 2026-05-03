import { describe, expect, it } from 'vitest';

import { router } from './index';

describe('service list routes', () => {
  it('registers service list and editor routes under service management', () => {
    const listRoute = router.getRoutes().find((item) => item.path === '/services/list');
    const createRoute = router.getRoutes().find((item) => item.path === '/services/create');
    const editRoute = router.getRoutes().find((item) => item.path === '/services/:serviceId/edit');

    expect(listRoute?.name).toBe('service-list');
    expect(listRoute?.meta.title).toBe('服务列表');
    expect(createRoute?.name).toBe('service-create');
    expect(createRoute?.meta.title).toBe('新增服务');
    expect(editRoute?.name).toBe('service-edit');
    expect(editRoute?.meta.title).toBe('修改服务');
  });
});
