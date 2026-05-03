import { describe, expect, it } from 'vitest';

describe('admin-web bootstrap', () => {
  it('exports a mountable root app factory', async () => {
    const mod = await import('./main');
    expect(mod.createAdminApp).toBeTypeOf('function');
  });
});
