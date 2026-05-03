import { describe, expect, it } from 'vitest';

import { resolveAdminPath } from './access';

describe('resolveAdminPath', () => {
  it('redirects guests to login', () => {
    expect(resolveAdminPath('/dashboard', { token: null, role: null })).toBe('/login');
  });

  it('allows public login page', () => {
    expect(resolveAdminPath('/login', { token: null, role: null })).toBe('/login');
  });

  it('allows authenticated admins', () => {
    expect(resolveAdminPath('/dashboard', { token: 'token', role: 'super_admin' })).toBe(
      '/dashboard',
    );
  });
});
