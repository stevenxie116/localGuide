import { BusinessException } from '@helpplay/exceptions';
import { ExecutionContext } from '@nestjs/common';

import { HeaderUserGuard } from './header-user.guard';

function buildCtx(headers: Record<string, string | undefined>): ExecutionContext {
  const req: { headers: Record<string, string | undefined>; user?: unknown } = { headers };
  return {
    switchToHttp: () => ({ getRequest: () => req }),
  } as unknown as ExecutionContext;
}

describe('HeaderUserGuard', () => {
  const guard = new HeaderUserGuard({ internalToken: 'secret-token' });

  it('缺少 x-internal-token 抛 401', () => {
    const ctx = buildCtx({ 'x-user-id': 'u1', 'x-user-role': 'user' });
    expect(() => guard.canActivate(ctx)).toThrow(BusinessException);
  });

  it('x-internal-token 不匹配抛 401', () => {
    const ctx = buildCtx({
      'x-internal-token': 'wrong',
      'x-user-id': 'u1',
      'x-user-role': 'user',
    });
    expect(() => guard.canActivate(ctx)).toThrow(BusinessException);
  });

  it('缺少 x-user-id 抛 401（即使 token 正确）', () => {
    const ctx = buildCtx({
      'x-internal-token': 'secret-token',
      'x-user-role': 'user',
    });
    expect(() => guard.canActivate(ctx)).toThrow(BusinessException);
  });

  it('token 与身份头齐全时放行并注入 user', () => {
    const ctx = buildCtx({
      'x-internal-token': 'secret-token',
      'x-user-id': 'u1',
      'x-user-role': 'user',
    });
    const req = ctx.switchToHttp().getRequest<{ user?: unknown }>();
    expect(guard.canActivate(ctx)).toBe(true);
    expect(req.user).toEqual({ userId: 'u1', role: 'user' });
  });
});
