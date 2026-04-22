import { AppJwtService } from './jwt.service';

describe('AppJwtService', () => {
  const svc = new AppJwtService({ secret: 's'.repeat(32), accessTtl: '1h', refreshTtl: '7d' });

  it('签发 access token 后可被 verify', () => {
    const token = svc.signAccess({ userId: 'u1', role: 'user' });
    const payload = svc.verify(token);
    expect(payload.userId).toBe('u1');
    expect(payload.role).toBe('user');
  });

  it('错误 secret 解析失败', () => {
    const token = svc.signAccess({ userId: 'u1', role: 'user' });
    const bad = new AppJwtService({ secret: 'x'.repeat(32), accessTtl: '1h', refreshTtl: '7d' });
    expect(() => bad.verify(token)).toThrow();
  });
});
