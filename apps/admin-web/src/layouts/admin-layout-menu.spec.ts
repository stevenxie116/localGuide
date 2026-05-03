import { mount } from '@vue/test-utils';
import { describe, expect, it, vi } from 'vitest';

import AdminLayout from './AdminLayout.vue';

vi.mock('@/stores/auth', () => ({
  useAuthStore: () => ({
    clearAuth: vi.fn(),
    role: 'operator',
    token: 'token',
  }),
}));

vi.mock('vue-router', () => ({
  useRoute: () => ({
    matched: [],
    path: '/talents/list',
  }),
  useRouter: () => ({
    push: vi.fn(),
  }),
}));

describe('admin layout menu', () => {
  it('does not show create escort as a talent-management submenu item', () => {
    const wrapper = mount(AdminLayout, {
      global: {
        stubs: {
          'el-aside': { template: '<aside><slot /></aside>' },
          'el-badge': { template: '<span><slot /></span>' },
          'el-breadcrumb': { template: '<nav><slot /></nav>' },
          'el-breadcrumb-item': { template: '<span><slot /></span>' },
          'el-container': { template: '<div><slot /></div>' },
          'el-dropdown': { template: '<div><slot /><slot name="dropdown" /></div>' },
          'el-dropdown-item': { template: '<div><slot /></div>' },
          'el-dropdown-menu': { template: '<div><slot /></div>' },
          'el-header': { template: '<header><slot /></header>' },
          'el-icon': { template: '<i><slot /></i>' },
          'el-main': { template: '<main><slot /></main>' },
          'el-menu': { template: '<ul><slot /></ul>' },
          'el-menu-item': { template: '<li><slot /></li>' },
          'el-sub-menu': { template: '<li><slot name="title" /><ul><slot /></ul></li>' },
          'router-view': { template: '<div />' },
          transition: false,
        },
      },
    });

    expect(wrapper.text()).toContain('达人列表');
    expect(wrapper.text()).not.toContain('新增达人');
  });
});
