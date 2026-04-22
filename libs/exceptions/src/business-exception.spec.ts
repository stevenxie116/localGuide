import { BusinessException } from './business-exception';
import { ErrorCodes } from './codes';

describe('BusinessException', () => {
  it('携带 http status 和 errorCode', () => {
    const ex = new BusinessException(ErrorCodes.USER.AUTH.TOKEN_EXPIRED);
    expect(ex.getStatus()).toBe(401);
    expect(ex.errorCode).toBe('USER.AUTH.TOKEN_EXPIRED');
    expect((ex.getResponse() as Record<string, unknown>).message).toContain('登录已过期');
  });

  it('支持覆盖 message 与 details', () => {
    const ex = new BusinessException(
      ErrorCodes.USER.AUTH.PHONE_ALREADY_REGISTERED,
      { phone: '138' },
      '手机号 138 已注册',
    );
    expect((ex.getResponse() as Record<string, unknown>).message).toBe('手机号 138 已注册');
    expect((ex.getResponse() as Record<string, unknown>).details).toEqual({ phone: '138' });
  });
});
