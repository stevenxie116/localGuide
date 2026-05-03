import { AppJwtService } from '@helpplay/auth';
import { describe, expect, it } from '@jest/globals';

import { AdminAuthService } from './admin-auth.service';

describe('AdminAuthService', () => {
  const jwt = new AppJwtService({
    secret: 'test-secret-value',
    accessTtl: '2h',
    refreshTtl: '7d',
  });
  const service = new AdminAuthService(jwt);

  it('returns token for bootstrap admin credentials', () => {
    const result = service.login('admin', 'admin123');

    expect(result.username).toBe('admin');
    expect(result.role).toBe('super_admin');
    expect(result.accessToken).toBeTruthy();
  });

  it('throws for invalid credentials', () => {
    expect(() => service.login('admin', 'wrong')).toThrow();
  });
});
